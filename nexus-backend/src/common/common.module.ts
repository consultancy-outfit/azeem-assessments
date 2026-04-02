import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MockDbService } from './services/mock-db.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { OptionalJwtGuard } from './guards/optional-jwt.guard';

@Global()
@Module({
  imports: [JwtModule.register({})],
  providers: [MockDbService, JwtAuthGuard, OptionalJwtGuard],
  exports: [MockDbService, JwtModule, JwtAuthGuard, OptionalJwtGuard],
})
export class CommonModule {}
