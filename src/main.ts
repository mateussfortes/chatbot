import { readFileSync } from 'fs';
import { join } from 'path';
import mammoth from 'mammoth';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const buffer = readFileSync(join(process.cwd(), 'knowledge', 'empresa.docx'));
  const { value } = await mammoth.extractRawText({ buffer });
  console.log(value);

  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
