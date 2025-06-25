import { ExampleClient } from "src/Clients/example.client";
export declare class ExampleService {
    private readonly exampleClient;
    constructor(exampleClient: ExampleClient);
    get(): Promise<void>;
}
