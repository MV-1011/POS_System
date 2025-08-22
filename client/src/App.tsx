import React, { useState, useEffect } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import styled from 'styled-components';
import LoginForm from './components/LoginForm';
import OrderScreen from './pages/OrderScreen';
import AdminDashboard from './pages/AdminDashboard';
import { User } from './types';

const AppContainer = styled.div`
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
`;

const Navigation = styled.nav`
  background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
  padding: 0 32px;
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  border-bottom: 3px solid #3498db;
  
  @media (max-width: 768px) {
    padding: 0 16px;
    height: 60px;
  }
`;

const NavBrand = styled.div`
  color: white;
  font-size: 24px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 12px;
  
  &::before {
    content: '🍽️';
    font-size: 28px;
  }
  
  @media (max-width: 768px) {
    font-size: 20px;
    gap: 8px;
    
    &::before {
      font-size: 24px;
    }
  }
`;

const NavLinks = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  
  @media (max-width: 768px) {
    gap: 4px;
  }
`;

const NavLink = styled.button<{ active?: boolean }>`
  background: ${props => props.active ? '#3498db' : 'transparent'};
  border: 2px solid ${props => props.active ? '#3498db' : 'transparent'};
  color: white;
  padding: 12px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  font-size: 14px;
  transition: all 0.3s ease;
  min-width: 100px;
  
  &:hover {
    background: ${props => props.active ? '#2980b9' : '#3498db'};
    border-color: #3498db;
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(52, 152, 219, 0.3);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  @media (max-width: 768px) {
    padding: 10px 16px;
    font-size: 13px;
    min-width: 80px;
  }
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  color: white;
  background: rgba(255, 255, 255, 0.1);
  padding: 12px 20px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  
  @media (max-width: 768px) {
    gap: 12px;
    padding: 8px 16px;
  }
`;

const UserDetails = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
`;

const UserName = styled.span`
  font-weight: 600;
  font-size: 14px;
`;

const UserRole = styled.span`
  font-size: 12px;
  opacity: 0.8;
  background: #3498db;
  padding: 2px 8px;
  border-radius: 12px;
  font-weight: 500;
`;

const LogoutButton = styled.button`
  background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(231, 76, 60, 0.3);
  
  &:hover {
    background: linear-gradient(135deg, #c0392b 0%, #a93226 100%);
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(231, 76, 60, 0.4);
  }
  
  &:active {
    transform: translateY(0);
  }
`;

const MainContent = styled.main`
  margin-top: 70px;
  min-height: calc(100vh - 70px);
  
  @media (max-width: 768px) {
    margin-top: 60px;
    min-height: calc(100vh - 60px);
  }
`;

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentRoute, setCurrentRoute] = useState('orders');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing authentication
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (error) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    
    setIsLoading(false);
  }, []);

  const handleLogin = (userData: User, token: string) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCurrentRoute('orders');
  };

  const canAccessAdmin = () => {
    return user && ['admin', 'manager'].includes(user.role);
  };

  if (isLoading) {
    return (
      <AppContainer>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh' 
        }}>
          Loading...
        </div>
      </AppContainer>
    );
  }

  if (!user) {
    return (
      <AppContainer>
        <LoginForm onLogin={handleLogin} />
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </AppContainer>
    );
  }

  return (
    <AppContainer>
      <Navigation>
        <NavBrand>RestaurantPOS</NavBrand>
        <NavLinks>
          <NavLink 
            active={currentRoute === 'orders'}
            onClick={() => setCurrentRoute('orders')}
          >
            Orders
          </NavLink>
          {canAccessAdmin() && (
            <NavLink 
              active={currentRoute === 'dashboard'}
              onClick={() => setCurrentRoute('dashboard')}
            >
              Dashboard
            </NavLink>
          )}
        </NavLinks>
        <UserInfo>
          <UserDetails>
            <UserName>{user.name}</UserName>
            <UserRole>
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </UserRole>
          </UserDetails>
          <LogoutButton onClick={handleLogout}>
            Logout
          </LogoutButton>
        </UserInfo>
      </Navigation>

      <MainContent>
        {currentRoute === 'orders' && <OrderScreen />}
        {currentRoute === 'dashboard' && canAccessAdmin() && <AdminDashboard />}
      </MainContent>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </AppContainer>
  );
}

export default App;
