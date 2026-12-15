import { Locator, Page } from "@playwright/test";

export type SocialNetwork = "x" | "facebook" | "linkedin";

export class SauceFooter {
  private readonly page: Page;
  private readonly socialLinks: Record<SocialNetwork, Locator>;

    // se DEFINEN los localizadores;
  constructor(page: Page) {
    this.page = page;
    this.socialLinks = {
      x: page.locator('[data-test="social-x"]'),
      facebook: page.locator('[data-test="social-facebook"]'),
      linkedin: page.locator('[data-test="social-linkedin"]'),
    };
  }

  async getLinkHref(network: SocialNetwork): Promise<string | null> {
    return this.socialLinks[network].getAttribute("href");
  }

  async getLinkTarget(network: SocialNetwork): Promise<string | null> {
    return this.socialLinks[network].getAttribute("target");
  }

  // Hace click en el enlace y devuelve la pestaña nueva que se abre.
  async openSocialLink(network: SocialNetwork): Promise<Page> {
    const popupPromise = this.page.waitForEvent("popup");
    await this.socialLinks[network].click();
    return popupPromise;
  }
}