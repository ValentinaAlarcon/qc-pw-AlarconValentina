import { expect, test } from "../fixtures/saucedemo.fixture";
import { SauceFooter, SocialNetwork } from "../../pages/saucedemo/SauceFooter"; 

// Datos para probar una red social.
type SocialLinkScenario = {
    network: SocialNetwork;
    label: string;
    expectedHref: string;
    expectedDomain: string | RegExp;
};

// Lista de datos de pruebal (el test se ejecutará una vez por cada elemento)
const socialLinks: SocialLinkScenario[] = [
    {
        network: "x",
        label: "X",
        expectedHref: "https://x.com/saucelabs",
        expectedDomain: /x\.com/,
    },
    {
        network: "facebook",
        label: "Facebook",
        expectedHref: "https://www.facebook.com/saucelabs",
        expectedDomain: /facebook\.com/,
    },
    {
        network: "linkedin",
        label: "LinkedIn",
        expectedHref: "https://www.linkedin.com/company/sauce-labs/",
        expectedDomain: /linkedin\.com/,
    },
];

test.describe(
    "SauceDemo - Footer Social Links",
    { tag: ["@saucedemo", "@footer",] },
    () => {
         // por cada red social se crea un test distinto.
        for (const link of socialLinks) {
            test("el enlace de " + link.label + " apunta a la URL correcta y se abre en una nueva pestaña", async ({                page,
                authenticatedInventoryPage,
            }) => {
                const footer = new SauceFooter(page);
                
                // PASO 1: comprobamos los atributos del enlace sin hacer click.
                await test.step("Verifica el href y que se abre en una nueva pestaña", async () => {
                    expect(await footer.getLinkHref(link.network)).toBe(link.expectedHref);
                    expect(await footer.getLinkTarget(link.network)).toBe("_blank");
                });

                //PASO 2: simular los sitios para evitar depender de la disponibilidad externa y que el test sea más estable
                await test.step("Simula los sitios externos para no depender de ellos", async () => {
                    await page.context().route(
                        /(x\.com|facebook\.com|linkedin\.com)/,
                        (route) =>
                            route.fulfill({
                                status: 200,
                                contentType: "text/html",
                                body: "<html><body>Sitio externo simulado</body></html>",
                            }),
                    );
                    });

                 // PASO 3: hacemos click y esperamos que la pestaña nueva que se abre.
                const newTab = await test.step("Hace click y espera a que se abra la nueva pestaña", async () => {
                    return footer.openSocialLink(link.network);
                });

                // PASO 4: comprobamos que la pestaña nueva es de la red correcta (solo dominio)
                await test.step("Verifica que la nueva pestaña tenga la URL correcta", async () => {
                    await expect(newTab).toHaveURL(link.expectedDomain);
                });

                // PASO 5: cerramos la pestaña abierta y volvemos a SauceDemo.
                await test.step("Cerrar la pestaña nueva y volver a SauceDemo", async () => {
                    await newTab.close();
                    await page.bringToFront();
                    await expect(page).toHaveURL(/inventory\.html/);
                    await authenticatedInventoryPage.waitUntilLoaded();
                });
            });
        }
    },
    );