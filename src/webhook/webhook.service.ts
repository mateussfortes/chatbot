import { BadRequestException, Injectable } from '@nestjs/common';
import { ChatbotService } from '../chatbot/chatbot.service';
import { UserService } from '../user/user.service';
import { WebhookDto } from './dto/webhook.dto';

/** +55, two-digit DDD, then an 8-digit landline or 9-digit mobile number. */
const BRAZIL_PHONE_PATTERN = /^\+55\d{2}\d{8,9}$/;

@Injectable()
export class WebhookService {
  constructor(
    private readonly userService: UserService,
    private readonly chatbotService: ChatbotService,
  ) {}

  async handle(payload: WebhookDto) {
    const from = typeof payload.from === 'string' ? payload.from.trim() : '';

    if (!BRAZIL_PHONE_PATTERN.test(from)) {
      throw new BadRequestException(
        'from must match +55 followed by DDD and number, for example +5551996403930',
      );
    }

    if (
      typeof payload.message !== 'string' ||
      payload.message.trim().length === 0
    ) {
      throw new BadRequestException('message must be a non-empty string');
    }

    let user = await this.userService.findByPhone(from);

    if (!user) {
      user = await this.userService.create(from);
    }

    const response = await this.chatbotService.process(user, payload.message);

    return { received: true, from: user.phone, message: response };
  }
}
