import { BadRequestException } from '@nestjs/common';
import { ChatbotService } from '../chatbot/chatbot.service';
import { UserService } from '../user/user.service';
import { WebhookService } from './webhook.service';

describe('WebhookService', () => {
  const userService = {
    findByPhone: jest.fn(),
    create: jest.fn(),
  };
  const chatbotService = {
    process: jest.fn(),
  };
  const service = new WebhookService(
    userService as unknown as UserService,
    chatbotService as unknown as ChatbotService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('rejects a request without a message', async () => {
    await expect(
      service.handle({
        from: '+5551996403930',
        message: undefined as unknown as string,
      }),
    ).rejects.toThrow(BadRequestException);

    expect(userService.findByPhone).not.toHaveBeenCalled();
    expect(chatbotService.process).not.toHaveBeenCalled();
  });

  it('rejects a from number that does not match +55, DDD, and number', async () => {
    await expect(
      service.handle({
        from: '5511999999999',
        message: 'hello',
      }),
    ).rejects.toThrow(BadRequestException);

    expect(userService.findByPhone).not.toHaveBeenCalled();
    expect(chatbotService.process).not.toHaveBeenCalled();
  });

  it('accepts a Brazilian from number and stores the trimmed value', async () => {
    userService.findByPhone.mockResolvedValue(null);
    userService.create.mockResolvedValue({
      id: 1,
      phone: '+5551996403930',
    });
    chatbotService.process.mockResolvedValue('ok');

    await expect(
      service.handle({
        from: ' +5551996403930 ',
        message: 'hello',
      }),
    ).resolves.toEqual({
      received: true,
      from: '+5551996403930',
      message: 'ok',
    });

    expect(userService.findByPhone).toHaveBeenCalledWith('+5551996403930');
    expect(userService.create).toHaveBeenCalledWith('+5551996403930');
  });
});
