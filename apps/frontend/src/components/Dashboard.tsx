import { useNavigate } from 'react-router-dom'
import '../styles/design-tokens.css'
import '../styles/components.css'
import '../styles/layout.css'
import { 
  Accessibility,
  Scanner,
  Build,
  Settings,
  Person,
  Menu,
  Close,
  Engineering
} from '@mui/icons-material'
import { useState } from 'react'

const Dashboard = () => {
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const modules = [
    {
      title: 'Designer de Palmilhas',
      description: 'Design 3D profissional de órteses personalizadas com ferramentas avançadas de modelagem',
      icon: <Accessibility />,
      path: '/insole-designer',
      color: 'primary',
      features: ['Modelagem 3D', 'Análise Biomecânica', 'Templates Médicos']
    },
    {
      title: 'Design de Fôrmas',
      description: 'Criação customizada de fôrmas de calçados a partir de escaneamentos precisos',
      icon: <Build />,
      path: '/last-designer',
      color: 'secondary',
      features: ['CAD Paramétrico', 'Escaneamento 3D', 'Produção CNC']
    },
    {
      title: 'Escaneamento 3D',
      description: 'Sistema integrado de captura 3D para medições precisas e análise de pressão',
      icon: <Scanner />,
      path: '/scan',
      color: 'tertiary',
      features: ['Escaneamento Rápido', 'Baropodometria', 'Análise Digital']
    },
    {
      title: 'Modelo Técnico da Palmilha',
      description: 'Visualização 3D técnica com especificações geométricas exatas e tolerâncias de manufatura',
      icon: <Engineering />,
      path: '/technical-insole',
      color: 'quaternary',
      features: ['Especificações Técnicas', 'Continuidade G2', 'Tolerância ±0.1mm']
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Moderno Inspirado no LutraCAD */}
      <header className="main-header">
        <nav className="main-nav">
          {/* Logo */}
          <a href="/" className="logo">
            <div className="logo__icon">
              <svg viewBox="0 0 32 32" fill="currentColor">
                <path d="M16 2L3 7v10c0 11 8 21 13 21s13-10 13-21V7L16 2z"/>
                <circle cx="16" cy="12" r="3"/>
                <path d="M16 16v8M12 18v6M20 18v6"/>
              </svg>
            </div>
            OrthoForm 3D
          </a>

          {/* Menu Desktop */}
          <ul className="nav-menu hidden md:flex">
            <li className="nav-menu__item">
              <a href="#" className="nav-menu__link nav-menu__link--active">
                Software
              </a>
            </li>
            <li className="nav-menu__item">
              <a href="#" className="nav-menu__link">
                Scanners
              </a>
            </li>
            <li className="nav-menu__item">
              <a href="#" className="nav-menu__link">
                Serviços
              </a>
            </li>
            <li className="nav-menu__item">
              <a href="#" className="nav-menu__link">
                Suporte
              </a>
            </li>
          </ul>

          {/* User Menu */}
          <div className="user-menu">
            <button className="btn btn--ghost btn--icon-only hidden md:flex">
              <Settings />
            </button>
            <div className="user-avatar">
              <Person />
            </div>
            
            {/* Mobile Menu Button */}
            <button 
              className="btn btn--ghost btn--icon-only md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <Close /> : <Menu />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="mobile-menu md:hidden">
            <div className="mobile-menu__content">
              <a href="#" className="mobile-menu__link">Software</a>
              <a href="#" className="mobile-menu__link">Scanners</a>
              <a href="#" className="mobile-menu__link">Serviços</a>
              <a href="#" className="mobile-menu__link">Suporte</a>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero__container">
          <h1 className="hero__title">
            Design Profissional de Órteses
          </h1>
          <p className="hero__subtitle">
            Plataforma completa para criação de palmilhas, fôrmas e dispositivos ortopédicos 
            com tecnologia 3D de última geração
          </p>
          <div className="hero__actions">
            <button 
              className="btn btn--primary btn--lg"
              onClick={() => navigate('/insole-designer')}
            >
              Começar Agora
            </button>
          </div>
        </div>
      </section>

      {/* Módulos Grid */}
      <section className="modules-grid">
        
        <div className="modules-grid__container">
          {modules.map((module, index) => (
            <div
              key={module.title}
              className="module-card"
              onClick={() => navigate(module.path)}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="module-card__icon">
                {module.icon}
              </div>
              
              <h3 className="module-card__title">
                {module.title}
              </h3>
              
              <p className="module-card__description">
                {module.description}
              </p>

              {/* Features List */}
              <div className="features-list">
                {module.features.map((feature) => (
                  <span key={feature} className="badge badge--primary">
                    {feature}
                  </span>
                ))}
              </div>

              <div className="module-card__action">
                <button className="btn btn--primary">
                  Abrir Módulo
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="features-container">
          <h2 className="features-title">
            Por que escolher OrthoForm 3D?
          </h2>
          
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3>Precisão Médica</h3>
              <p>Ferramentas desenvolvidas com base em padrões médicos e antropométricos brasileiros</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Workflow Otimizado</h3>
              <p>Processo completo do escaneamento à produção em menos de 30 minutos</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🔬</div>
              <h3>Tecnologia Avançada</h3>
              <p>Integração com scanners 3D, baropodometria e sistemas de manufatura digital</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Análise Completa</h3>
              <p>Relatórios detalhados com análise biomecânica e recomendações clínicas</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="main-footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>OrthoForm 3D</h4>
            <p>Soluções profissionais para design e fabricação de dispositivos ortopédicos</p>
          </div>
          
          <div className="footer-section">
            <h4>Produto</h4>
            <ul>
              <li><a href="#">Designer de Palmilhas</a></li>
              <li><a href="#">Design de Fôrmas</a></li>
              <li><a href="#">Escaneamento 3D</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Suporte</h4>
            <ul>
              <li><a href="#">Documentação</a></li>
              <li><a href="#">Tutoriais</a></li>
              <li><a href="#">Contato</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Empresa</h4>
            <ul>
              <li><a href="#">Sobre</a></li>
              <li><a href="#">Blog</a></li>
              <li><a href="#">Carreiras</a></li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; 2024 OrthoForm 3D. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  )
}

export default Dashboard