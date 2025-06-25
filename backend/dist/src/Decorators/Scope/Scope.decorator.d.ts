import { CustomDecorator } from '@nestjs/common';
import { Scope } from 'src/Models/Scope/Scope.model';
export declare const Scopes: (...scopes: Scope[]) => CustomDecorator<string>;
