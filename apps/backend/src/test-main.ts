import { NestFactory } from '@nestjs/core';
import { Module, Controller, Post, Body } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

@Controller('auth')
export class TestAuthController {
  @Post('login')
  async login(@Body() loginDto: any) {
    console.log('Login attempt:', loginDto);
    return {
      success: true,
      message: 'Login endpoint working',
      user: { id: 1, email: loginDto.email, name: 'Test User' },
      token: 'test-jwt-token'
    };
  }
}

@Module({
  controllers: [TestAuthController],
})
export class TestAppModule {}

async function bootstrap() {
  try {
    console.log('🚀 Iniciando OrtoCAD Backend (Teste)...');

    const app = await NestFactory.create(TestAppModule, {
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
      .setTitle('OrtoCAD API (Test)')
      .setDescription('Test API for CORS verification')
      .setVersion('1.0')
      .addTag('test')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    // Configurar porta
    const port = process.env.PORT || 3001;

    await app.listen(port, '0.0.0.0');
    console.log(`✅ Backend (Teste) rodando em http://localhost:${port}`);
    console.log(`📚 API Docs: http://localhost:${port}/api/docs`);
    console.log(`🔐 Login endpoint: http://localhost:${port}/api/v1/auth/login`);

  } catch (error) {
    console.error('❌ Erro ao iniciar backend:', error);
    process.exit(1);
  }
}

bootstrap();