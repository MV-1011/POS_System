import React, { useState } from 'react';
import styled from 'styled-components';
import { toast } from 'react-toastify';
import { authApi } from '../api/posApi';

const LoginContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
`;

const LoginCard = styled.div`
  background: white;
  border-radius: 16px;
  padding: 40px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
`;

const Logo = styled.div`
  text-align: center;
  margin-bottom: 32px;
`;

const LogoText = styled.h1`
  margin: 0;
  font-size: 28px;
  color: #212529;
  font-weight: 700;
`;

const Subtitle = styled.p`
  margin: 8px 0 0 0;
  color: #6c757d;
  text-align: center;
`;

const LoginTabs = styled.div`
  display: flex;
  margin-bottom: 24px;
  background: #f8f9fa;
  border-radius: 8px;
  padding: 4px;
`;

const TabButton = styled.button<{ active: boolean }>`
  flex: 1;
  padding: 12px;
  border: none;
  background: ${props => props.active ? 'white' : 'transparent'};
  color: ${props => props.active ? '#212529' : '#6c757d'};
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    color: #212529;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  margin-bottom: 6px;
  color: #495057;
  font-weight: 500;
  font-size: 14px;
`;

const Input = styled.input`
  padding: 12px 16px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.2s;
  
  &:focus {
    outline: none;
    border-color: #007bff;
  }
  
  &::placeholder {
    color: #adb5bd;
  }
`;

const PinInput = styled.input`
  padding: 12px 16px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 24px;
  text-align: center;
  letter-spacing: 8px;
  font-weight: 600;
  transition: border-color 0.2s;
  
  &:focus {
    outline: none;
    border-color: #007bff;
  }
`;

const SubmitButton = styled.button`
  padding: 14px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
  margin-top: 8px;
  
  &:hover {
    background: #0056b3;
  }
  
  &:disabled {
    background: #6c757d;
    cursor: not-allowed;
  }
`;

const ErrorMessage = styled.div`
  color: #dc3545;
  font-size: 14px;
  margin-top: 8px;
  text-align: center;
`;

const DemoInfo = styled.div`
  margin-top: 24px;
  padding: 16px;
  background: #e7f3ff;
  border: 1px solid #bee5eb;
  border-radius: 8px;
  font-size: 12px;
  color: #004085;
`;

interface LoginFormProps {
  onLogin: (user: any, token: string) => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onLogin }) => {
  const [loginType, setLoginType] = useState<'email' | 'pin'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [restaurantId] = useState('68a071a760a9c59f6341a83c'); // Restaurant ID from database
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await authApi.login(email, password);
      onLogin(response.user, response.token);
      toast.success('Login successful!');
    } catch (error: any) {
      setError(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePinLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('=== FRONTEND PIN LOGIN DEBUG ===');
    console.log('PIN entered:', pin);
    console.log('PIN length:', pin?.length);
    console.log('Restaurant ID:', restaurantId);
    console.log('PIN type:', typeof pin);
    console.log('Restaurant ID type:', typeof restaurantId);
    
    if (!pin || pin.length !== 4) {
      console.log('❌ PIN validation failed');
      setError('Please enter a 4-digit PIN');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      console.log('🚀 Sending PIN login request...');
      const response = await authApi.pinLogin(pin, restaurantId);
      console.log('✅ PIN login response:', response);
      
      onLogin(response.user, response.token);
      toast.success('Login successful!');
    } catch (error: any) {
      console.log('❌ PIN login error:', error);
      console.log('Error response:', error.response?.data);
      console.log('Error status:', error.response?.status);
      setError(error.response?.data?.message || 'Invalid PIN');
    } finally {
      setLoading(false);
    }
  };

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 4);
    setPin(value);
  };

  return (
    <LoginContainer>
      <LoginCard>
        <Logo>
          <LogoText>RestaurantPOS</LogoText>
          <Subtitle>Point of Sale System</Subtitle>
        </Logo>

        <LoginTabs>
          <TabButton 
            active={loginType === 'email'} 
            onClick={() => setLoginType('email')}
            type="button"
          >
            Email Login
          </TabButton>
          <TabButton 
            active={loginType === 'pin'} 
            onClick={() => setLoginType('pin')}
            type="button"
          >
            PIN Login
          </TabButton>
        </LoginTabs>

        {loginType === 'email' ? (
          <Form onSubmit={handleEmailLogin}>
            <FormGroup>
              <Label>Email Address</Label>
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </FormGroup>
            
            <FormGroup>
              <Label>Password</Label>
              <Input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </FormGroup>
            
            <SubmitButton type="submit" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
            </SubmitButton>
          </Form>
        ) : (
          <Form onSubmit={handlePinLogin}>
            <FormGroup>
              <Label>Employee PIN</Label>
              <PinInput
                type="text"
                placeholder="0000"
                value={pin}
                onChange={handlePinChange}
                maxLength={4}
                required
              />
            </FormGroup>
            
            <SubmitButton type="submit" disabled={loading}>
              {loading ? 'Signing In...' : 'Clock In'}
            </SubmitButton>
          </Form>
        )}

        {error && <ErrorMessage>{error}</ErrorMessage>}

        <DemoInfo>
          <strong>Demo Credentials:</strong><br />
          Email: admin@restaurant.com<br />
          Password: password123<br />
          PIN: 1234
        </DemoInfo>
      </LoginCard>
    </LoginContainer>
  );
};

export default LoginForm;