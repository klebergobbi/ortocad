import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { SimpleAppModule } from './simple-app.module';

async function bootstrap() {
  try {
    console.log('🚀 Iniciando OrtoCAD Backend...');
    
    const app = await NestFactory.create(SimpleAppModule, {
      logger: ['error', 'warn', 'log']
    });
    
    // Configurar CORS
    app.enableCors({
      origin: [
        'http://localhost:3000',
        'http://localhost:3030',
        'http://localhost:5167',
        'http://127.0.0.1:3000',
        'http://127.0.0.1:3030'
      ],
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true,
    });

    // Configurar prefixo global da API
    app.setGlobalPrefix('api/v1');

    // Configurar Swagger
    const config = new DocumentBuilder()
      .setTitle('OrtoCAD API')
      .setDescription('Professional Orthotic Design API')
      .setVersion('1.0')
      .addTag('ortocad')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    // Configurar porta
    const port = process.env.PORT || 3001;
    
    await app.listen(port, '0.0.0.0');
    console.log(`✅ Backend rodando em http://localhost:${port}`);
    console.log(`📚 API Docs: http://localhost:${port}/api/docs`);
    
  } catch (error) {
    console.error('❌ Erro ao iniciar backend:', error);
    process.exit(1);
  }
}

bootstrap();