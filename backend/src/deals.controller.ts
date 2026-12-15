import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { CompanyId } from './company-id.decorator';
import { deals, Deal } from './data';

@Controller('deals')
export class DealsController {
  @Get()
  list(@CompanyId() companyId: string) {
    return deals.list(companyId);
  }

  @Get(':id')
  get(@CompanyId() companyId: string, @Param('id') id: string) {
    return deals.get(companyId, id);
  }

  @Post()
  create(@CompanyId() companyId: string, @Body() body: Partial<Deal>) {
    return deals.create(companyId, { title: body.title ?? '', stage: body.stage ?? 'new', value: body.value ?? 0 });
  }

  @Patch(':id')
  update(@CompanyId() companyId: string, @Param('id') id: string, @Body() body: Partial<Deal>) {
    const { title, stage, value } = body;
    return deals.update(companyId, id, { ...(title && { title }), ...(stage && { stage }), ...(value !== undefined && { value }) });
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CompanyId() companyId: string, @Param('id') id: string) {
    deals.remove(companyId, id);
  }
}
