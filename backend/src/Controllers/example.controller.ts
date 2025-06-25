import { Controller, Get, Param, Query } from '@nestjs/common';
import { ExampleService } from 'src/Services/example.service';

@Controller('/auth')
export class ExampleController {
  constructor(
    private readonly exampleService: ExampleService,
  ) {}

}
