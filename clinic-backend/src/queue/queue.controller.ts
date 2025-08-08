import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateQueueDto } from './dto/create-queue.dto';
import { QueueStatus } from './entities/queue.entity';
import { QueueService } from './queue.service';

@Controller('queue')
export class QueueController {
  constructor(private readonly queueService: QueueService) {}

  @Post()
  addToQueue(@Body() createQueueDto: CreateQueueDto) {
    return this.queueService.addToQueue(createQueueDto);
  }

  @Get()
  findAll() {
    return this.queueService.findAll();
  }

  @Get('active')
  findActive() {
    return this.queueService.findActive();
  }

  @Get('stats')
  getStats() {
    return this.queueService.getQueueStats();
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number, 
    @Body() body: { status: QueueStatus }
  ) {
    return this.queueService.updateStatus(id, body.status);
  }

  @Patch(':id/priority')
  updatePriority(
    @Param('id', ParseIntPipe) id: number, 
    @Body() body: { priority: string }
  ) {
    return this.queueService.updatePriority(id, body.priority);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.queueService.remove(id);
  }
}