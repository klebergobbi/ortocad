# 🧪 Como Testar o OrtoCAD

## ⚡ Método Mais Rápido (Windows)

### 1. Abra o PowerShell ou CMD como Administrador
```batch
# Navegue até a pasta do projeto
cd C:\projetos\orto1

# Execute o setup automático
npm run setup:win
```

### 2. Inicie a Aplicação
```batch
# Este comando vai iniciar tudo automaticamente
npm run start:win
```

### 3. Aguarde e Acesse
- ⏳ Aguarde 2-3 minutos para tudo inicializar
- 🌍 A aplicação abrirá automaticamente em: http://localhost:3000
- 📚 API Docs disponível em: http://localhost:3001/api/docs

### 4. Popule os Dados de Teste
```batch
# Execute após a aplicação estar rodando
npm run seed:win
```

### 5. Faça Login
- **Usuário Admin**: admin@ortocad.com / admin123
- **Usuário Demo**: demo@ortocad.com / demo123

---

## 🎮 O Que Testar

### ✅ Dashboard
- [ ] Ver métricas principais
- [ ] Gráficos e estatísticas
- [ ] Atividades recentes

### ✅ Pacientes
- [ ] Lista de pacientes
- [ ] Detalhes do paciente
- [ ] Buscar pacientes
- [ ] Dados médicos e medidas

### ✅ Design 3D
- [ ] Editor de palmilhas 3D
- [ ] Ferramentas de modelagem
- [ ] Painel de propriedades
- [ ] Visualização interativa

### ✅ Produção
- [ ] Fila de produção
- [ ] Status de máquinas
- [ ] Progresso de orders
- [ ] Métricas de produção

### ✅ API Backend
- [ ] Acesse http://localhost:3001/api/docs
- [ ] Teste endpoints de autenticação
- [ ] Teste CRUD de pacientes
- [ ] Documentação Swagger

---

## 🐛 Se Algo Der Errado

### Comando de Emergência
```batch
# Para tudo e limpa
npm run stop:win
docker-compose down -v
docker system prune -f

# Recomeça do zero
npm run setup:win
npm run start:win
```

### Problemas Comuns

**Docker não inicia:**
- Abra Docker Desktop manualmente
- Aguarde aparecer "Docker Desktop is running"

**Porta 3000/3001 ocupada:**
```batch
# Ver o que está usando
netstat -an | findstr :3000

# Mudar processo ou reiniciar Windows
```

**Banco de dados vazio:**
```batch
# Popular novamente
npm run seed:win
```

**Erro de permissão:**
- Execute como Administrador
- Ou configure WSL2

---

## 📊 Logs e Depuração

```batch
# Ver logs de todos os serviços
docker-compose logs -f

# Ver logs específicos
docker-compose logs -f backend
docker-compose logs -f frontend

# Status dos containers
docker ps
```

---

## 🎯 Principais Funcionalidades para Testar

### 1. Sistema de Autenticação ✅
- Login/logout
- Perfis de usuário
- Proteção de rotas

### 2. Interface 3D ✅
- Viewport 3D funcional
- Controles de câmera
- Renderização de modelos

### 3. Gestão de Dados ✅
- CRUD completo de pacientes
- Armazenamento no PostgreSQL
- Relacionamentos entre entidades

### 4. API Robusta ✅
- Documentação automática
- Validação de dados
- Tratamento de erros

### 5. Arquitetura Escalável ✅
- Monorepo organizado
- Tipagem compartilhada
- Docker containerizado

---

## 🏁 Resultado Esperado

Após seguir os passos, você terá:

1. ✅ **Frontend React** rodando em localhost:3000
2. ✅ **Backend NestJS** rodando em localhost:3001
3. ✅ **PostgreSQL** com dados de teste
4. ✅ **MongoDB** com modelos 3D
5. ✅ **Redis** para cache
6. ✅ **MinIO** para arquivos
7. ✅ **Interface 3D** funcional
8. ✅ **Sistema completo** integrado

---

**🎉 Divirta-se testando o OrtoCAD!**

Para dúvidas ou problemas, verifique os logs com `docker-compose logs -f`