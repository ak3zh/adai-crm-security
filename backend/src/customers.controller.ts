import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { CompanyId } from './company-id.decorator';
import { checkNotes } from './notes';
import { customers, Customer } from './data';

@Controller('customers')
export class CustomersController {
  @Get()
  list(@CompanyId() companyId: string) {
    return customers.list(companyId);
  }

  @Get(':id')
  get(@CompanyId() companyId: string, @Param('id') id: string) {
    return customers.get(companyId, id);
  }

  @Post()
  create(@CompanyId() companyId: string, @Body() body: Partial<Customer>) {
    checkNotes(body.notes);
    return customers.create(companyId, { name: body.name ?? '', phone: body.phone ?? '', notes: body.notes ?? '' });
  }

  @Patch(':id')
  update(@CompanyId() companyId: string, @Param('id') id: string, @Body() body: Partial<Customer>) {
    checkNotes(body.notes);
    const { name, phone, notes } = body;
    return customers.update(companyId, id, { ...(name && { name }), ...(phone && { phone }), ...(notes && { notes }) });
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CompanyId() companyId: string, @Param('id') id: string) {
    customers.remove(companyId, id);
  }
}
