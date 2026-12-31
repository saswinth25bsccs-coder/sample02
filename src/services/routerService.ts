import Navigo from 'navigo';

export type RouteHandler = () => void;

/**
 * Client-side router service powered by Navigo.
 */
export class RouterService {
  private router: Navigo;

  constructor(root = '/') {
    this.router = new Navigo(root);
  }

  public register(path: string, handler: RouteHandler): void {
    this.router.on(path, handler);
  }

  public navigate(path: string): void {
    this.router.navigate(path);
  }

  public start(): void {
    this.router.resolve();
  }
}
