import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  
  app.setGlobalPrefix('api')
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:3030',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3030'
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
  })
  
  const config = new DocumentBuilder()
    .setTitle('OrtoCAD API')
    .setDescription('Professional Orthotic Design API')
    .setVersion('1.0')
    .addTag('ortocad')
    .build()
  
  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('api/docs', app, document)
  
  await app.listen(3001, '0.0.0.0')
  console.log('OrtoCAD Backend running on http://localhost:3001')
}

bootstrap()