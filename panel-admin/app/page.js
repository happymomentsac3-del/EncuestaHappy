'use client';

import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import LoginScreen from '../components/LoginScreen';
import DashboardTab from '../components/DashboardTab';
import ContratosTab from '../components/ContratosTab';
import EncuestasTab from '../components/EncuestasTab';
import ConfiguracionTab from '../components/ConfiguracionTab';
import { generateMockResponses, normalizeRow } from '../components/dataUtils';

const DEFAULT_CONFIG = {
  nombre_empresa: 'Happy Moments',
  logo_url: '/logo.png',
  color_primario: '#FF5470',
  color_secundario: '#7C5CFC',
  contacto_telefono: '',
  contacto_email: '',
  mensaje_bienvenida: 'Tu opinión nos ayuda a mejorar cada fiesta. Son solo 2 minutos.',
  mensaje_agradecimiento: 'Tu opinión nos ayuda a hacer que cada evento sea un Happy Moment.',
  requiere_confirmacion: false,
};

export default function PanelAdminPage() {
  const [authed, setAuthed] = useState(null); // null = verificando
  const [loading, setLoading] = useState(true);
  const [loginError, setLoginError] = useState(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [responses, setResponses] = useState([]);
  const [contratos, setContratos] = useState([]);
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [contratosLoading, setContratosLoading] = useState(false);
  const [responsesLoading, setResponsesLoading] = useState(false);

  const fetchResponses = async () => {
    setResponsesLoading(true);
    try {
      const res = await fetch('/api/stats');
      if (res.status === 401) { setAuthed(false); return; }
      const json = await res.json();
      if (json.configured === false) {
        setDemoMode(true);
        setResponses(generateMockResponses());
      } else {
        setDemoMode(false);
        setResponses((json.respuestas || []).map(normalizeRow));
      }
    } finally {
      setResponsesLoading(false);
    }
  };

  const fetchContratos = async () => {
    setContratosLoading(true);
    try {
      const res = await fetch('/api/contratos');
      if (res.status === 401) { setAuthed(false); return; }
      const json = await res.json();
      setContratos(json.contratos || []);
    } finally {
      setContratosLoading(false);
    }
  };

  const fetchConfig = async () => {
    const res = await fetch('/api/config');
    if (res.status === 401) { setAuthed(false); return; }
    const json = await res.json();
    if (json.configuracion) setConfig({ ...DEFAULT_CONFIG, ...json.configuracion, logo_url: json.configuracion.logo_url || DEFAULT_CONFIG.logo_url });
  };

  const checkSession = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/stats');
      if (res.status === 401) {
        setAuthed(false);
        setLoading(false);
        return;
      }
      setAuthed(true);
      await Promise.all([fetchResponses(), fetchContratos(), fetchConfig()]);
    } catch (err) {
      setAuthed(false);
    }
    setLoading(false);
  };

  useEffect(() => { checkSession(); }, []);

  const handleLogin = async (password) => {
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setLoginError('Contraseña incorrecta');
        setLoggingIn(false);
        return;
      }
      await checkSession();
    } catch (err) {
      setLoginError('No se pudo conectar. Intenta de nuevo.');
    }
    setLoggingIn(false);
  };

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST' });
    setAuthed(false);
    setResponses([]);
    setContratos([]);
  };

  const handleCreateContrato = async ({ codigo, cliente, telefono, es_prueba }) => {
    const res = await fetch('/api/contratos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codigo, cliente, telefono, es_prueba }),
    });
    const json = await res.json();
    if (!res.ok) return { error: json.error || 'No se pudo crear el contrato.' };
    await fetchContratos();
    return { ok: true };
  };

  const handleUpdateContrato = async (codigoActual, updates) => {
    const res = await fetch(`/api/contratos/${encodeURIComponent(codigoActual)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    const json = await res.json();
    if (!res.ok) return { error: json.error || 'No se pudo actualizar el contrato.' };
    await fetchContratos();
    return { ok: true };
  };

  const handleDeleteContrato = async (codigo) => {
    await fetch(`/api/contratos/${encodeURIComponent(codigo)}`, { method: 'DELETE' });
    await fetchContratos();
  };

  const handleDeleteRespuesta = async (id) => {
    await fetch(`/api/respuestas/${encodeURIComponent(id)}`, { method: 'DELETE' });
    await Promise.all([fetchResponses(), fetchContratos()]);
  };

  const handleSaveConfig = async (values) => {
    const res = await fetch('/api/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    });
    const json = await res.json();
    if (!res.ok) return { error: json.error || 'No se pudo guardar la configuración.' };
    setConfig({ ...DEFAULT_CONFIG, ...json.configuracion });
    return { ok: true };
  };

  if (authed === false) {
    return <LoginScreen onLogin={handleLogin} loading={loggingIn} error={loginError} config={config} />;
  }

  if (loading || authed === null) {
    return <div className="flex min-h-screen items-center justify-center bg-paper text-gray-400">Cargando…</div>;
  }

  return (
    <div className="flex min-h-screen bg-paper">
      <Sidebar active={activeTab} onChange={setActiveTab} onLogout={handleLogout} config={config} />
      <main className="flex-1 p-5 sm:p-8">
        {activeTab === 'dashboard' && (
          <DashboardTab responses={responses} contratos={contratos} demoMode={demoMode} />
        )}
        {activeTab === 'contratos' && (
          <ContratosTab
            contratos={contratos}
            loading={contratosLoading}
            onCreate={handleCreateContrato}
            onUpdate={handleUpdateContrato}
            onDelete={handleDeleteContrato}
          />
        )}
        {activeTab === 'encuestas' && (
          <EncuestasTab responses={responses} loading={responsesLoading} onDelete={handleDeleteRespuesta} />
        )}
        {activeTab === 'configuracion' && (
          <ConfiguracionTab initialConfig={config} demoMode={demoMode} onSave={handleSaveConfig} />
        )}
      </main>
    </div>
  );
}
