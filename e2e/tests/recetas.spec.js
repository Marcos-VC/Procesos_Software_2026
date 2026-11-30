import { expect, test } from "@playwright/test";

const apiUrl = "http://localhost:3100";
const userId = "5d37a69d-97c8-4280-afb7-2dc90467d688";
const pantryUrl = `${apiUrl}/api/pantry/${userId}`;
const recipesUrl = `${pantryUrl}/recipes`;

// Los tests comparten backend con otras HU que cambian despensa, alergias y dieta:
// cada uno deja el perfil de demo (gluten y cacahuetes, omnívora) y su despensa inicial antes y después.
async function resetState(request) {
  await request.put(`${apiUrl}/api/users/${userId}/allergies`, { data: ["gluten", "cacahuetes"] });
  await request.put(`${apiUrl}/api/users/${userId}/diet-type`, { data: { dietType: "omnivore" } });
  for (const item of await (await request.get(pantryUrl)).json()) {
    await request.delete(`${pantryUrl}/${item.id}`);
  }
  for (const [name, quantity, unit] of [
    ["Arroz integral", 500, "g"],
    ["Pechuga de pollo", 300, "g"],
    ["Huevos", 6, "unidades"],
  ]) {
    await request.post(pantryUrl, { data: { name, quantity, unit } });
  }
}

async function openPantry(page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Despensa" }).click();
  await expect(page.getByRole("heading", { name: "Despensa virtual" })).toBeVisible();
  return page.getByRole("region", { name: "Recetas sugeridas" });
}

// HU 4.2 - Sugerencias de recetas según la despensa
test.describe("HU 4.2 Recibir sugerencias de recetas basadas en los productos de la despensa", () => {
  test.beforeEach(({ request }) => resetState(request));
  test.afterEach(({ request }) => resetState(request));

  test("AC1: con productos en la despensa se muestran recetas que los usan, ordenadas por ingredientes que ya tiene y con los que faltan", async ({
    page,
    request,
  }) => {
    // Dado que el usuario tiene productos en la despensa (también uno escrito en minúsculas)
    await request.post(pantryUrl, { data: { name: "cebolla", quantity: 2, unit: "unidades" } });

    // Cuando abre la pestaña Despensa
    const recipes = await openPantry(page);
    await expect(recipes.getByRole("heading", { name: "Recetas con lo que tienes" })).toBeVisible();

    // Entonces ve recetas que usan esos productos, con la que más ingredientes tiene primero
    const arrozConPollo = recipes.getByRole("article", { name: "Arroz con pollo" });
    await expect(arrozConPollo).toBeVisible();
    await expect(arrozConPollo).toContainText("40 min");
    await expect(arrozConPollo).toContainText("Tienes 3 de 4 ingredientes");
    await expect(recipes.getByRole("article").first()).toHaveAccessibleName("Arroz con pollo");

    // Y sabe qué ingredientes tiene y cuáles le faltan
    const ingredientes = arrozConPollo.getByRole("list", { name: "Ingredientes de Arroz con pollo" });
    for (const name of ["Arroz integral", "Pechuga de pollo", "Cebolla"]) {
      const chip = ingredientes.getByRole("listitem").filter({ hasText: name });
      await expect(chip).toContainText("lo tienes");
      await expect(chip).not.toContainText("Falta");
    }
    await expect(ingredientes.getByRole("listitem").filter({ hasText: "Tomate" })).toContainText("Falta");

    // Y el orden de la pantalla es el de la API: proporción de ingredientes disponibles, de mayor a menor
    const suggested = await (await request.get(recipesUrl)).json();
    const ratios = suggested.map((recipe) => recipe.availableCount / recipe.totalCount);
    expect(ratios).toEqual([...ratios].sort((a, b) => b - a));
    expect(suggested[0]).toMatchObject({ name: "Arroz con pollo", availableCount: 3, totalCount: 4 });
    expect(suggested.every((recipe) => recipe.availableCount > 0)).toBe(true);
    await expect(recipes.getByRole("article")).toHaveCount(suggested.length);
    await expect(recipes.getByRole("heading", { level: 4 })).toHaveText(
      suggested.map((recipe) => recipe.name),
    );
  });

  test("AC2: al añadir o quitar un producto las sugerencias se actualizan al instante y sin coincidencias se muestra el mensaje vacío", async ({
    page,
  }) => {
    // Dado que el usuario está en su despensa y no hay receta con garbanzos sugerida
    const recipes = await openPantry(page);
    await expect(recipes.getByRole("article", { name: "Arroz con pollo" })).toBeVisible();
    await expect(recipes.getByRole("article", { name: "Ensalada de garbanzos" })).toHaveCount(0);

    // Cuando añade un producto que usa una receta nueva
    await page.getByLabel("Nombre del ingrediente").fill("Garbanzos");
    await page.getByRole("button", { name: "Añadir" }).click();

    // Entonces la receta aparece al instante con ese ingrediente como disponible
    const garbanzos = recipes.getByRole("article", { name: "Ensalada de garbanzos" });
    await expect(garbanzos).toContainText("Tienes 1 de 4 ingredientes");

    // Y cuando lo elimina, la receta desaparece
    await page.getByRole("button", { name: "Eliminar Garbanzos" }).click();
    await expect(garbanzos).toHaveCount(0);

    // Y cuando se queda sin productos, se muestra el mensaje de que no hay recetas
    for (const name of ["Arroz integral", "Pechuga de pollo", "Huevos"]) {
      await page.getByRole("button", { name: `Eliminar ${name}` }).click();
    }
    await expect(
      recipes.getByText("No hay recetas con tus productos. Añade más ingredientes a tu despensa."),
    ).toBeVisible();
    await expect(recipes.getByRole("article")).toHaveCount(0);
  });

  test("AC3: no se sugieren recetas con alérgenos del perfil ni incompatibles con la dieta, y la API devuelve 404 si el usuario no existe", async ({
    page,
    request,
  }) => {
    // Dado un perfil alérgico al gluten, con la despensa de la demo
    // Cuando abre la pestaña Despensa
    const recipes = await openPantry(page);
    await expect(recipes.getByRole("article", { name: "Arroz con pollo" })).toBeVisible();

    // Entonces no se sugieren las recetas con gluten aunque usen productos de la despensa (UI y API)
    await expect(recipes.getByRole("article", { name: "Pollo empanado" })).toHaveCount(0);
    const withAllergy = await (await request.get(recipesUrl)).json();
    expect(withAllergy.map((recipe) => recipe.name)).not.toContain("Pollo empanado");

    // Y sin esa alergia sí aparecen
    await request.put(`${apiUrl}/api/users/${userId}/allergies`, { data: [] });
    const withoutAllergy = await (await request.get(recipesUrl)).json();
    expect(withoutAllergy.map((recipe) => recipe.name)).toContain("Pollo empanado");

    // Y con dieta vegetariana tampoco se sugieren las recetas con carne (UI y API)
    await request.put(`${apiUrl}/api/users/${userId}/diet-type`, { data: { dietType: "vegetarian" } });
    const vegetarian = await (await request.get(recipesUrl)).json();
    const names = vegetarian.map((recipe) => recipe.name);
    expect(names).toContain("Tortilla de patatas");
    expect(names).not.toContain("Arroz con pollo");
    expect(names).not.toContain("Pollo al horno con patatas");

    await page.reload();
    await page.getByRole("button", { name: "Despensa" }).click();
    await expect(recipes.getByRole("article", { name: "Tortilla de patatas" })).toBeVisible();
    await expect(recipes.getByRole("article", { name: "Arroz con pollo" })).toHaveCount(0);

    // Y si el usuario no existe, la API responde 404
    const notFound = await request.get(`${apiUrl}/api/pantry/${crypto.randomUUID()}/recipes`);
    expect(notFound.status()).toBe(404);
    expect((await notFound.json()).error).toBe(true);
  });
});
