import React, { useState, useCallback } from 'react';
import type { ZapispSuccessResponse, ZapispErrorResponse } from './types';
import { InvitationForm } from './components/InvitationForm';
import { InvitationResult } from './components/InvitationResult';

// NOTE FOR PRODUCTION:
// The API token and direct API calls have been removed from the client-side code.
// This application is now designed to communicate with a backend proxy (e.g., a serverless function)
// at the endpoint `/api/lookup`. This backend is responsible for securely storing
// the API token and making requests to the Zapisp API.

const App: React.FC = () => {
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [invitationData, setInvitationData] = useState<ZapispSuccessResponse | null>(null);

  const handleReset = useCallback(() => {
    setCpf('');
    setPhone('');
    setError(null);
    setInvitationData(null);
    setIsLoading(false);
  }, []);
  
  const isValidCpf = (cpf: string): boolean => {
    if (!cpf) return false;
  
    const cpfDigits = cpf.replace(/\D/g, '');
  
    if (cpfDigits.length !== 11 || /^(\d)\1{10}$/.test(cpfDigits)) {
      return false;
    }
  
    let sum = 0;
    let remainder;
  
    for (let i = 1; i <= 9; i++) {
      sum = sum + parseInt(cpfDigits.substring(i - 1, i)) * (11 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) {
      remainder = 0;
    }
    if (remainder !== parseInt(cpfDigits.substring(9, 10))) {
      return false;
    }
  
    sum = 0;
    for (let i = 1; i <= 10; i++) {
      sum = sum + parseInt(cpfDigits.substring(i - 1, i)) * (12 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) {
      remainder = 0;
    }
    if (remainder !== parseInt(cpfDigits.substring(10, 11))) {
      return false;
    }
  
    return true;
  };

  const handleSubmit = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setInvitationData(null);

    if (!isValidCpf(cpf)) {
        setError('Por favor, insira um CPF válido.');
        setIsLoading(false);
        return;
    }

    const formattedPhone = phone.replace(/\D/g, '');
    if (formattedPhone.length < 10 || formattedPhone.length > 11) {
        setError('Por favor, insira um número de telefone válido com DDD (10 ou 11 dígitos).');
        setIsLoading(false);
        return;
    }

    // Prepend the country code '55' required by the Zapisp API
    const phoneForApi = `55${formattedPhone}`;

    try {
      // This fetch call now points to your own backend proxy endpoint.
      const response = await fetch(`/api/lookup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone: phoneForApi }),
      });
      
      const data: ZapispSuccessResponse | ZapispErrorResponse = await response.json();

      if (!response.ok) {
        const errorMessage = (data as ZapispErrorResponse).error || `Erro de comunicação com o servidor. Status: ${response.status}`;
        throw new Error(errorMessage);
      }
      
      if ('error' in data) {
        setError(data.error);
      } else if ('success' in data) {
        setInvitationData(data as ZapispSuccessResponse);
      } else {
        setError('Recebemos uma resposta inesperada do servidor.');
      }
    } catch (e) {
      console.error("API request failed:", e);
      let detailedError = 'Ocorreu um erro de comunicação. Verifique sua conexão ou tente novamente mais tarde.';
      if (e instanceof Error) {
          detailedError = e.message;
      }
      setError(detailedError);
    } finally {
      setIsLoading(false);
    }
  }, [cpf, phone]);

  return (
    <div className="bg-transparent flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
          <div className="px-6 py-8 sm:px-10 sm:py-10">
            {invitationData ? (
              <InvitationResult 
                name={invitationData.success.cliente.client_name}
                link={invitationData.success.convite}
                onReset={handleReset}
              />
            ) : (
              <InvitationForm 
                cpf={cpf}
                phone={phone}
                onCpfChange={(e) => setCpf(e.target.value)}
                onPhoneChange={(e) => setPhone(e.target.value)}
                onSubmit={handleSubmit}
                isLoading={isLoading}
                error={error}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
