import { ExampleService } from 'src/Services/example.service';
export declare class ExampleController {
    private readonly exampleService;
    constructor(exampleService: ExampleService);
    get(): Promise<void>;
}
