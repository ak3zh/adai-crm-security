import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { CompanyId } from './company-id.decorator';
import { tasks, Task } from './data';

@Controller('tasks')
export class TasksController {
  @Get()
  list(@CompanyId() companyId: string) {
    return tasks.list(companyId);
  }

  @Get(':id')
  get(@CompanyId() companyId: string, @Param('id') id: string) {
    return tasks.get(companyId, id);
  }

  @Post()
  create(@CompanyId() companyId: string, @Body() body: Partial<Task>) {
    return tasks.create(companyId, { title: body.title ?? '', done: false });
  }

  @Patch(':id')
  update(@CompanyId() companyId: string, @Param('id') id: string, @Body() body: Partial<Task>) {
    const { title, done } = body;
    return tasks.update(companyId, id, { ...(title && { title }), ...(done !== undefined && { done }) });
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CompanyId() companyId: string, @Param('id') id: string) {
    tasks.remove(companyId, id);
  }
}
