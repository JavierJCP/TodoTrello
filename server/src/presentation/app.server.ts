import express, { Router } from "express";
import cors from "cors";

interface Options {
  port: number;
  routes: Router;
}

export class AppServer {
  private readonly app = express();
  private readonly port: number;
  private readonly routes: Router;
  constructor({ routes, port }: Options) {
    this.routes = routes;
    this.port = port;
  }
  async start() {
    this.app.disable("x-powered-by");
    //midlewares
    this.app.use(cors());
    this.app.use(express.json());
    //routes
    this.app.use(this.routes);
    // listener
    this.app.listen(this.port, () => {
      console.log(`🚀 http://localhost:${this.port}`);
    });
  }
}
