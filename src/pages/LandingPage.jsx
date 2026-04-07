// pages/LandingPage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBrain, FaHeartbeat, FaComment, FaClock, FaMapMarkerAlt, FaEnvelope, FaPhone, FaCheckCircle, FaUserMd, FaHospital, FaEye, FaEyeSlash, FaFlask, FaStethoscope, FaHeadSideVirus, FaComments, FaUserFriends, FaChild, FaUsers, FaLightbulb, FaChartLine } from 'react-icons/fa';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import logoImage from '../assets/logo.png';
import heroImage from '../assets/logo.png';
import centerImage from '../assets/center.png';
import aboutImage from '../assets/about.jpg';
import { supabase } from '../lib/supabaseClient';
import './LandingPage.css'; // Import custom CSS

const services = [
  {
    icon: FaBrain,
    iconClass: 'bg-primary',
    title: 'Psychological Test',
    description: 'Psychological tests are standardized assessments designed to measure an individuals mental and behavioral characteristics. They provide objective data on various aspects, including cognitive abilities, personality traits, emotional states, and aptitude. The results help in diagnosis, treatment planning, and personal development.'
  },
  {
    icon: FaStethoscope,
    iconClass: 'bg-info',
    title: 'Neuro Psychiatric Screening',
    description: 'This service involves a preliminary evaluation to identify potential neurological or psychiatric conditions that may require further investigation. It is a brief process that helps differentiate between conditions with similar symptoms, ensuring that an individual receives the most appropriate and specialized care.'
  },
  {
    icon: FaHeadSideVirus,
    iconClass: 'bg-success',
    title: 'Neuro Psychological Test',
    description: 'Neuropsychological tests are comprehensive evaluations used to assess brain function and behavior. These tests measure various cognitive domains, such as memory, attention, problem-solving, and language. They are often used to diagnose and monitor conditions like traumatic brain injury, dementia, stroke, and learning disabilities.'
  },
  {
    icon: FaComments,
    iconClass: 'bg-warning',
    title: 'Psychotherapy',
    description: 'Psychotherapy, also known as "talk therapy," is a collaborative treatment process between a therapist and a client. It helps individuals explore their thoughts, feelings, and behaviors to gain insight and develop effective coping strategies. Psychotherapy can address a wide range of mental health concerns, including depression, anxiety, trauma, and relationship issues.'
  },
  {
    icon: FaHospital,
    iconClass: 'bg-danger',
    title: 'Clinical Consultation',
    description: 'Clinical consultation provides expert guidance and professional advice on complex mental health cases. This service is typically sought by other professionals, such as doctors, educators, or social workers, to assist in diagnosis, treatment planning, or to gain a different perspective on a clients case.'
  },
  {
    icon: FaUserFriends,
    iconClass: 'bg-secondary',
    title: 'Personality Assessment',
    description: 'Personality assessment uses standardized tools to evaluate an individuals unique patterns of thinking, feeling, and behaving. The results provide insight into an individuals strengths, preferences, and potential challenges, which can be valuable for career planning, personal development, and improving interpersonal relationships.'
  },
  {
    icon: FaLightbulb,
    iconClass: 'bg-primary',
    title: 'Cognitive Skills Training',
    description: 'Stress management services provide individuals with practical techniques and strategies to cope with and reduce the negative effects of stress. This can include learning mindfulness, relaxation exercises, time management skills, and cognitive restructuring to build resilience and improve overall well-being.'
  },
  {
    icon: FaHeartbeat,
    iconClass: 'bg-info',
    title: 'Stress Management',
    description: 'Stress management services provide individuals with practical techniques and strategies to cope with and reduce the negative effects of stress. This can include learning mindfulness, relaxation exercises, time management skills, and cognitive restructuring to build resilience and improve overall well-being.'
  },
  {
    icon: FaChild,
    iconClass: 'bg-success',
    title: 'Child & Adolescent Services',
    description: 'These services are specifically tailored to address the unique developmental, emotional, and behavioral needs of children and adolescents. They include a range of interventions, such as individual therapy, play therapy, and academic support, to help young people navigate challenges and thrive.'
  },
  {
    icon: FaUsers,
    iconClass: 'bg-warning',
    title: 'Family Counseling',
    description: 'Family counseling is a form of psychotherapy that focuses on resolving conflicts and improving communication within a family unit. It helps family members understand each others perspectives and work together to create a healthier, more supportive home environment.'
  }
];

const LandingPage = () => {
  const [showMap, setShowMap] = useState(false);

  // Function to scroll to services section
  const scrollToServices = (e) => {
    e.preventDefault();
    const servicesSection = document.getElementById('services');
    const navbar = document.querySelector('.navbar');
    
    if (servicesSection) {
      // Calculate precise positioning
      const navbarHeight = navbar ? navbar.offsetHeight : 80; // Default navbar height
      const servicesOffsetTop = servicesSection.offsetTop;
      const targetPosition = servicesOffsetTop - navbarHeight - 10; // Extra 10px margin
      
      // Scroll to the exact position with precise control
      window.scrollTo({
        top: Math.max(0, targetPosition), // Ensure we don't scroll to negative position
        behavior: 'smooth'
      });
      
      // Add a slight delay to ensure smooth scrolling completes
      setTimeout(() => {
        // Fine-tune the position if needed
        const currentScroll = window.pageYOffset;
        const servicesTop = servicesSection.offsetTop;
        const navbarBottom = navbarHeight;
        
        // If services section is not perfectly positioned, adjust
        if (Math.abs(currentScroll - (servicesTop - navbarBottom)) > 5) {
          window.scrollTo({
            top: servicesTop - navbarBottom,
            behavior: 'smooth'
          });
        }
      }, 300);
    }
    
    // Close mobile menu if open
    const navbarCollapse = document.getElementById('navbarNav');
    if (navbarCollapse && navbarCollapse.classList.contains('show')) {
      const navbarToggler = document.querySelector('.navbar-toggler');
      if (navbarToggler) {
        navbarToggler.click();
      }
    }
  };

  // Bootstrap collapse functionality is now handled by the global import


  return (
    <div className="landing-page">
      {/* Navigation */}
      <nav className="navbar navbar-expand-lg navbar-light fixed-top bg-white py-3 shadow-sm">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center" to="/">
            <img src={logoImage} alt="MS GOROSPE Logo" height="60" className="me-2 logo-animation" />
            <span className="fw-bold fs-4" style={{ color: '#bd7880' }}>MS GOROSPE</span>
          </Link>
          
          <button 
            className="navbar-toggler" 
            type="button" 
            data-bs-toggle="collapse" 
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <a className="nav-link nav-link-hover" href="#home">Home</a>
              </li>
              <li className="nav-item">
                <a 
                  className="nav-link nav-link-hover" 
                  href="#services"
                  onClick={scrollToServices}
                >
                  Services
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link nav-link-hover" href="#about">About</a>
              </li>
              <li className="nav-item">
                <a className="nav-link nav-link-hover" href="#contact">Contact</a>
              </li>
            </ul>
            
            <div className="ms-lg-3 mt-3 mt-lg-0 d-flex align-items-center">
              <Link 
                to="/login" 
                className="btn btn-sm me-2 btn-hover-effect" 
                style={{ 
                  fontSize: '0.875rem', 
                  padding: '0.375rem 0.75rem',
                  background: 'white',
                  border: '1px solid #bd7880',
                  color: '#bd7880',
                  borderRadius: '8px',
                  fontWeight: '500',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = '#bd7880';
                  e.target.style.color = 'white';
                  e.target.style.borderColor = '#bd7880';
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 4px 15px rgba(189, 120, 128, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'white';
                  e.target.style.color = '#bd7880';
                  e.target.style.borderColor = '#bd7880';
                  e.target.style.transform = 'translateY(0px)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                Log In
              </Link>
              <Link 
                to="/register" 
                className="btn btn-sm btn-hover-effect" 
                style={{ 
                  fontSize: '0.875rem', 
                  padding: '0.375rem 0.75rem',
                  background: '#bd7880',
                  border: '1px solid #bd7880',
                  color: 'white',
                  borderRadius: '8px',
                  fontWeight: '500',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = '#a86a72';
                  e.target.style.borderColor = '#a86a72';
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 4px 15px rgba(189, 120, 128, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = '#bd7880';
                  e.target.style.borderColor = '#bd7880';
                  e.target.style.transform = 'translateY(0px)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </nav>
      
      {/* Hero Section - Modern Minimalist Design */}
      <section 
        id="home" 
        className="landing-hero hero-section-modern"
        style={{
          minHeight: '100vh',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          paddingTop: '100px',
          paddingBottom: '60px',
          background: 'linear-gradient(180deg, #FFFFFF 0%, #FFF8F5 100%)',
          overflow: 'hidden'
        }}
      >
        {/* Subtle Background Pattern */}
        <div 
          className="hero-background-pattern"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            opacity: 0.15,
            backgroundImage: `url(${centerImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        ></div>

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="row align-items-center">
            {/* Left Column - Content */}
            <div className="col-lg-6 col-md-12 mb-5 mb-lg-0">
              <div className="hero-content-modern" style={{ paddingRight: '2rem' }}>
                <h1 
                  className="hero-title-modern mb-4" 
                  style={{ 
                    fontSize: 'clamp(2rem, 5vw, 3.5rem)', 
                    fontWeight: '300',
                    color: '#000000',
                    lineHeight: '1.2',
                    letterSpacing: '-0.02em',
                    marginBottom: '1.5rem'
                  }}
                >
                  <span style={{ fontWeight: '600', color: '#bd7880' }}>MS GOROSPE</span>
                  <br />
                  <span style={{ fontWeight: '300', color: '#000000' }}>Psychological Assessment Center</span>
                </h1>
                
                <div 
                  className="hero-divider mb-4" 
                  style={{
                    width: '60px',
                    height: '3px',
                    backgroundColor: '#bd7880',
                    borderRadius: '2px',
                    marginBottom: '2rem'
                  }}
                ></div>
                
                <p 
                  className="hero-subtitle-modern mb-5" 
                  style={{ 
                    fontSize: '1.15rem',
                    fontWeight: '300',
                    color: '#000000',
                    lineHeight: '1.8',
                    maxWidth: '500px',
                    marginBottom: '2.5rem'
                  }}
                >
                  Expert psychological evaluations and therapy services tailored to your unique needs. 
                  Your journey to mental wellness starts here.
                </p>
                
                <div className="hero-buttons-modern d-flex flex-column flex-sm-row gap-3">
                  <Link 
                    to="/register" 
                    className="btn-modern-primary"
                    style={{
                      padding: '16px 32px',
                      backgroundColor: '#bd7880',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      fontWeight: '500',
                      textDecoration: 'none',
                      display: 'inline-block',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 12px rgba(189, 120, 128, 0.3)'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 6px 20px rgba(189, 120, 128, 0.4)';
                      e.target.style.backgroundColor = '#a86a72';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 4px 12px rgba(189, 120, 128, 0.3)';
                      e.target.style.backgroundColor = '#bd7880';
                    }}
                  >
                    Get Started
                  </Link>
                  <a 
                    href="#services" 
                    className="btn-modern-outline"
                    onClick={scrollToServices}
                    style={{
                      padding: '16px 32px',
                      backgroundColor: 'transparent',
                      color: '#bd7880',
                      border: '2px solid #E5E7EB',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      fontWeight: '500',
                      textDecoration: 'none',
                      display: 'inline-block',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.borderColor = '#bd7880';
                      e.target.style.color = '#bd7880';
                      e.target.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.borderColor = '#E5E7EB';
                      e.target.style.color = '#bd7880';
                      e.target.style.transform = 'translateY(0)';
                    }}
                  >
                    Our Services
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column - Image */}
            <div className="col-lg-6 col-md-12" style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start', paddingTop: '-40px' }}>
              <img 
                src={logoImage} 
                alt="MS GOROSPE Psychological Assessment Center"
                style={{
                  width: '70%',
                  height: 'auto',
                  objectFit: 'contain',
                  transition: 'transform 0.5s ease',
                  marginTop: '-40px'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'scale(1)';
                }}
              />
            </div>
          </div>
        </div>
        
        {/* Minimalist scroll indicator */}
        <div 
          className="scroll-indicator-modern"
          style={{
            position: 'absolute',
            bottom: '40px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
            zIndex: 10
          }}
        >
          <span style={{ fontSize: '0.75rem', color: '#bd7880', letterSpacing: '0.1em' }}>SCROLL</span>
          <div 
            style={{
              width: '1px',
              height: '40px',
              backgroundColor: '#FFB894',
              animation: 'scrollDown 2s infinite'
            }}
          ></div>
        </div>
      </section>
      
      {/* Services Section */}
      <section id="services" className="landing-section py-5" style={{ backgroundColor: '#ffffff', minHeight: 'auto' }}>
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="section-title text-primary fw-bold mb-3" style={{ fontSize: '2.5rem', color: '#bd7880' }}>Services</h2>
            <div className="section-divider mx-auto mb-4" style={{ width: '60px', height: '1px', backgroundColor: '#FFB894' }}></div>
            <p className="lead" style={{ fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto', color: '#000000' }}>
              We provide professional psychological services designed to support mental wellness and personal growth.
            </p>
          </div>
          
          {/* Desktop Services Grid - Hidden on small mobile screens */}
          <div className="desktop-services-grid d-none d-md-block">
            <div className="row justify-content-center" style={{ gap: '2rem' }}>
              {services.map((service, idx) => (
                <div className="col-6 col-md-4 col-lg-2 d-flex justify-content-center" key={service.title} style={{ marginBottom: '2rem', padding: '0 0.75rem' }}>
                  <div style={{ position: 'relative' }}>
                    <div
                      className="service-card h-100 p-4 rounded shadow-sm"
                      style={{ 
                        cursor: 'pointer', 
                        display: 'flex', 
                        flexDirection: 'column', 
                        justifyContent: 'center', 
                        alignItems: 'center',
                        width: '100%',
                        backgroundColor: '#ffffff',
                        border: 'none',
                        borderRadius: '35px',
                        transition: 'all 0.3s ease',
                        minHeight: '200px',
                        position: 'relative'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-5px)';
                        e.currentTarget.style.boxShadow = '0 8px 25px rgba(255, 184, 148, 0.15)';
                        const popup = e.currentTarget.parentElement.querySelector('.service-description-popup');
                        if (popup) {
                          popup.style.opacity = '1';
                          popup.style.visibility = 'visible';
                          popup.style.transform = 'translate(-50%, -50%) scale(1)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.08)';
                        const popup = e.currentTarget.parentElement.querySelector('.service-description-popup');
                        if (popup) {
                          popup.style.opacity = '0';
                          popup.style.visibility = 'hidden';
                          popup.style.transform = 'translate(-50%, -50%) scale(0.95)';
                        }
                      }}
                    >
                      <div 
                        className="service-icon rounded-circle d-flex align-items-center justify-content-center mb-3" 
                        style={{ 
                          width: '80px', 
                          height: '80px', 
                          margin: '0 auto',
                          backgroundColor: '#bd7880',
                          color: '#ffffff',
                          boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
                        }}
                      >
                        {React.createElement(service.icon, { size: 28, color: '#ffffff' })}
                      </div>
                      <h4 className="service-title text-center mb-3" style={{ 
                        fontSize: '1rem', 
                        fontWeight: '600',
                        color: '#bd7880',
                        lineHeight: '1.3'
                      }}>
                        {service.title}
                      </h4>
                    </div>
                    <div className="service-description-popup" style={{
                      position: 'fixed',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      backgroundColor: '#ffffff',
                      padding: '2.5rem',
                      borderRadius: '15px',
                      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.25)',
                      width: '50vw',
                      maxWidth: '600px',
                      minWidth: '400px',
                      maxHeight: '70vh',
                      opacity: 0,
                      visibility: 'hidden',
                      transition: 'all 0.3s ease',
                      zIndex: 2000,
                      border: '2px solid rgba(255, 184, 148, 0.3)',
                      pointerEvents: 'none',
                      overflow: 'auto'
                    }}>
                      <h5 style={{ 
                        fontSize: '1.5rem', 
                        fontWeight: '700',
                        color: '#bd7880',
                        marginBottom: '1.25rem',
                        textAlign: 'center'
                      }}>
                        {service.title}
                      </h5>
                      <p style={{ 
                        fontSize: '1rem', 
                        color: '#000000',
                        lineHeight: '1.8',
                        margin: 0,
                        textAlign: 'left'
                      }}>
                        {service.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile Services Carousel - Only on small mobile screens */}
          <div className="d-md-none">
            <Swiper
              modules={[Pagination, Navigation]}
              spaceBetween={40}
              slidesPerView={1}
              pagination={false}
              navigation={false}
              breakpoints={{
                576: {
                  slidesPerView: 2,
                  spaceBetween: 40,
                },
                768: {
                  slidesPerView: 3,
                  spaceBetween: 50,
                }
              }}
              className="services-swiper"
            >
              {services.map((service, idx) => (
                <SwiperSlide key={service.title}>
                  <div style={{ position: 'relative', margin: '0 20px' }}>
                   <div
                     className="service-card-mobile h-100 p-4 rounded shadow-sm"
                     style={{ 
                       cursor: 'pointer', 
                       display: 'flex', 
                       flexDirection: 'column', 
                       justifyContent: 'center', 
                       alignItems: 'center',
                       backgroundColor: '#ffffff',
                       border: 'none',
                       borderRadius: '35px',
                       transition: 'all 0.3s ease',
                       minHeight: '250px',
                       position: 'relative'
                     }}
                     onMouseEnter={(e) => {
                       const popup = e.currentTarget.parentElement.querySelector('.service-description-popup-mobile');
                       if (popup) {
                         popup.style.opacity = '1';
                         popup.style.visibility = 'visible';
                         popup.style.transform = 'translate(-50%, -50%) scale(1)';
                       }
                     }}
                     onMouseLeave={(e) => {
                       const popup = e.currentTarget.parentElement.querySelector('.service-description-popup-mobile');
                       if (popup) {
                         popup.style.opacity = '0';
                         popup.style.visibility = 'hidden';
                         popup.style.transform = 'translate(-50%, -50%) scale(0.95)';
                       }
                     }}
                   >
                    <div 
                      className="service-icon-mobile rounded-circle d-flex align-items-center justify-content-center mb-3" 
                      style={{ 
                        width: '90px', 
                        height: '90px', 
                        margin: '0 auto',
                        backgroundColor: '#bd7880',
                        color: '#ffffff',
                        boxShadow: '0 6px 20px rgba(0, 0, 0, 0.15)',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      {React.createElement(service.icon, { size: 28, color: '#ffffff' })}
                    </div>
                    <h4 className="service-title-mobile text-center mb-3" style={{ 
                      fontSize: '1.1rem', 
                      fontWeight: '600',
                      color: '#bd7880',
                      lineHeight: '1.3'
                    }}>
                      {service.title}
                    </h4>
                  </div>
                  <div className="service-description-popup-mobile" style={{
                    position: 'fixed',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    backgroundColor: '#ffffff',
                    padding: '2rem',
                    borderRadius: '15px',
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.25)',
                    width: '90vw',
                    maxWidth: '500px',
                    maxHeight: '70vh',
                    opacity: 0,
                    visibility: 'hidden',
                    transition: 'all 0.3s ease',
                    zIndex: 2000,
                    border: '2px solid rgba(255, 184, 148, 0.3)',
                    pointerEvents: 'none',
                    overflow: 'auto'
                  }}>
                    <h5 style={{ 
                      fontSize: '1.3rem', 
                      fontWeight: '700',
                      color: '#bd7880',
                      marginBottom: '1rem',
                      textAlign: 'center'
                    }}>
                      {service.title}
                    </h5>
                    <p style={{ 
                      fontSize: '0.95rem', 
                      color: '#000000',
                      lineHeight: '1.8',
                      margin: 0,
                      textAlign: 'left'
                    }}>
                      {service.description}
                    </p>
                  </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </section>
      
      {/* About Section */}
      <section id="about" className="landing-section py-5" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', backgroundColor: 'white' }}>
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6 mb-4 mb-lg-0">
              <div className="about-image-wrapper">
                <img src={aboutImage} alt="About MS GOROSPE" className="img-fluid rounded shadow-lg about-image" />
                <div className="about-image-overlay">
                  <div className="experience-badge">
                    <span className="number">6+</span>
                    <span className="text">Years of Excellence</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <h2 className="section-title text-primary fw-bold mb-4" style={{ color: '#bd7880' }}>About MS Gorospe</h2>
              <div className="section-divider mb-4" style={{ backgroundColor: '#bd7880' }}></div>
              <p className="mb-4 text-justify" style={{ color: '#000000' }}>
                MS GOROSPE Psychological Assessment Center (MSGPAC) is a premier provider of psychological assessment services, dedicated to enhancing mental well-being through expert evaluations and innovative solutions.
              </p>
              <p className="mb-5 text-justify" style={{ color: '#000000' }}>
                Established in 2018 by educator Bonna Mae S. Gorospe, MSGPAC has grown from a child development center into a full-scale psychological assessment facility, serving individuals, schools, and organizations with the highest standards of care.
              </p>
              
              <div className="vision-mission-card mb-4">
                <div className="d-flex align-items-start">
                  <div className="icon-wrapper rounded-circle p-3 me-3" style={{ backgroundColor: 'white', color: '#bd7880' }}>
                    <FaEye size={20} />
                  </div>
                  <div>
                    <h5 className="fw-bold mb-2" style={{ color: '#ffffff' }}>Vision</h5>
                    <p className="mb-0" style={{ color: '#ffffff' }}>
                      To be a leading psychological assessment center committed to enhancing mental well-being through innovative, accurate, and accessible psychological services.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="vision-mission-card">
                <div className="d-flex align-items-start">
                  <div className="icon-wrapper rounded-circle p-3 me-3" style={{ backgroundColor: 'white', color: '#bd7880' }}>
                    <FaHeartbeat size={20} />
                  </div>
                  <div>
                    <h5 className="fw-bold mb-2" style={{ color: '#ffffff' }}>Mission</h5>
                    <p className="mb-0" style={{ color: '#ffffff' }}>
                      At MSGPAC, we provide high-quality psychological services that foster mental health awareness and support diverse populations through expert knowledge, advanced technologies, and a holistic approach to mental health.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="landing-section py-5 bg-gradient-primary" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="section-title text-peach  fw-bold mb-3" style={{ color: '#bd7880' }}>Get in Touch</h2>
            <div className="section-divider bg-white mx-auto mb-4" style={{ backgroundColor: '#bd7880' }}></div>
            <p className="lead" style={{ color: '#000000' }}>We're here to answer your questions and help you on your journey to mental wellness</p>
          </div>
          
          <div className="row justify-content-center g-4">
            <div className="col-lg-10">
              <div className="row g-4 justify-content-center">
                {/* Location Card */}
                <div className="col-12 col-sm-6 col-lg-4">
                  <div className="contact-card h-100 p-4 text-center">
                    <div 
                      className="contact-icon-wrapper mx-auto mb-3"
                      onClick={() => setShowMap(!showMap)}
                      style={{ cursor: 'pointer', transition: 'transform 0.3s ease' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'scale(1.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                    >
                      <FaMapMarkerAlt size={30} />
                    </div>
                    <h5 className="fw-bold mb-3" style={{ color: '#ffffff' }}>Visit Us</h5>
                    <p className="mb-0" style={{ color: '#ffffff' }}>
                      2nd Floor Bantay Arcade,<br />
                      Barangay VI, Roxas Dike,<br />
                      Bantay, Ilocos Sur
                    </p>
                    <p className="small mt-2" style={{ fontSize: '0.85rem', color: '#ffffff' }}>
                      Click the icon above to view on map
                    </p>
                  </div>
                </div>
                
                {/* Phone Card */}
                <div className="col-12 col-sm-6 col-lg-4">
                  <div className="contact-card h-100 p-4 text-center">
                    <div className="contact-icon-wrapper mx-auto mb-3">
                      <FaPhone size={30} />
                    </div>
                    <h5 className="fw-bold mb-3" style={{ color: '#ffffff' }}>Call Us</h5>
                    <p className="mb-0" style={{ color: '#ffffff' }}>
                      <a href="tel:+63776740984" className="text-decoration-none" style={{ color: '#ffffff' }}>(077) 674-0984</a><br />
                      <a href="tel:+639275450235" className="text-decoration-none" style={{ color: '#ffffff' }}>0927 545 0235</a><br />
                      Mon-Fri: 9:00 AM - 5:00 PM
                    </p>
                  </div>
                </div>
                
                {/* Email Card */}
                <div className="col-12 col-sm-6 col-lg-4">
                  <div className="contact-card h-100 p-4 text-center">
                    <div className="contact-icon-wrapper mx-auto mb-3">
                      <FaEnvelope size={30} />
                    </div>
                    <h5 className="fw-bold mb-3" style={{ color: '#ffffff' }}>Email Us</h5>
                    <p className="mb-0" style={{ color: '#ffffff' }}>
                      <a href="mailto:msgorospepac@gmail.com" className="text-decoration-none" style={{ color: '#ffffff' }}>msgorospepac@gmail.com</a><br />
                      <a href="mailto:info@msgorospe.com" className="text-decoration-none" style={{ color: '#ffffff' }}>info@msgorospe.com</a><br />
                      <span className="small" style={{ color: '#ffffff' }}>We'll respond within 24 hours</span>
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Google Maps Section */}
              {showMap && (
                <div className="row mt-4">
                  <div className="col-12">
                    <div className="contact-card p-3">
                      <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3827.2345678901234!2d120.3869039!3d17.5803829!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x338e650a4f085ae7%3A0xd241dac844eab049!2sBantay%20Arcade!5e0!3m2!1sen!2sph!4v1234567890!5m2!1sen!2sph"
                        width="100%"
                        height="450"
                        style={{ border: 0, borderRadius: '10px' }}
                        allowFullScreen=""
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        title="MS GOROSPE Location - Bantay Arcade"
                      ></iframe>
                    </div>
                  </div>
                </div>
              )}
              
              {/* CTA Section */}
              <div className="row mt-5">
                <div className="col-12">
                  <div className="cta-section text-center">
                    <h4 className="fw-bold mb-3" style={{ color: '#bd7880' }}>Ready to Start Your Journey?</h4>
                    <p className="mb-4" style={{ color: '#000000' }}>
                      Take the first step towards better mental health. Our team of professionals is ready to support you.
                    </p>
                    <div className="d-flex flex-column flex-sm-row gap-2 gap-sm-3 justify-content-center align-items-center">
                      <Link to="/register" className="btn btn-white btn-lg px-4 px-sm-5 btn-hover-effect" style={{ color: '#bd7880', borderColor: '#bd7880' }}>Book an Appointment</Link>
                      <a href="tel:+639275450235" className="btn btn-outline-peach btn-lg px-4 px-sm-5 btn-hover-effect" style={{ color: '#ffffff', backgroundColor: '#bd7880', borderColor: '#bd7880' }}>Call Now</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="footer py-5">
        <div className="container">
          <div className="row">
            <div className="col-lg-4 mb-4 mb-lg-0">
              <img src={logoImage} alt="MS GOROSPE Logo" className="footer-logo mb-3" style={{maxHeight: '80px', width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover'}} />
              <p className="mb-4" style={{ color: '#ffffff' }}>
                Providing premium psychological assessment services with compassion, expertise, and the highest standards of care.
              </p>
            </div>
            
            <div className="col-lg-2 col-md-6 mb-4 mb-md-0">
              <h5 className="footer-title mb-3">Quick Links</h5>
              <ul className="footer-links list-unstyled">
                <li><a href="#home" className="footer-link">Home</a></li>
                <li><a href="#services" className="footer-link">Services</a></li>
                <li><a href="#about" className="footer-link">About Us</a></li>
                <li><a href="#contact" className="footer-link">Contact</a></li>
                <li><Link to="/login" className="footer-link">Client Login</Link></li>
              </ul>
            </div>
            
            <div className="col-lg-3 col-md-6 mb-4 mb-md-0">
              <h5 className="footer-title mb-3">Our Services</h5>
              <ul className="footer-links list-unstyled">
                <li><a href="#services" className="footer-link">Psychological Testing</a></li>
                <li><a href="#services" className="footer-link">Neuropsychiatric Screening</a></li>
                <li><a href="#services" className="footer-link">Cognitive Assessments</a></li>
                <li><a href="#services" className="footer-link">Therapy Services</a></li>
                <li><a href="#services" className="footer-link">Consultation</a></li>
              </ul>
            </div>
            
            <div className="col-lg-3 col-md-6 mb-4 mb-md-0">
              <h5 className="footer-title mb-3">Contact Us</h5>
              <ul className="footer-links list-unstyled">
                <li><a href="tel:+639275450235" className="footer-link">0927 545 0235</a></li>
                <li><a href="tel:+63776740984" className="footer-link">(077) 674-0984</a></li>
                <li><a href="mailto:msgorospepac@gmail.com" className="footer-link">msgorospepac@gmail.com</a></li>
                <li><a href="mailto:info@msgorospe.com" className="footer-link">info@msgorospe.com</a></li>
                <li><a href="#contact" className="footer-link">Get Directions</a></li>
              </ul>
            </div>
          </div>
          
          <div className="row mt-4">
            <div className="col-12 text-center">
              <p className="mb-0" style={{ color: '#ffffff' }}>
                &copy; {new Date().getFullYear()} MS GOROSPE Psychological Assessment Center. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
      
    </div>
  );
};

export default LandingPage;