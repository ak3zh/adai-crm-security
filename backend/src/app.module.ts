import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { CompanyGuard } from './company.guard';
import { CustomersController } from './customers.controller';
import { DealsController } from './deals.controller';
import { TasksController } from './tasks.controller';
import { HealthController } from './health.controller';

@Module({
  controllers: [CustomersController, DealsController, TasksController, HealthController],
  providers: [{ provide: APP_GUARD, useClass: CompanyGuard }],
})
export class AppModule {}
