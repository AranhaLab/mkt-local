'use client';

import { useState } from 'react';
import type { Coordenadas } from '@/types/domain';

/** A posição é solicitada somente a partir de uma ação do usuário. */
export function usePosicaoAtual() {
  const [buscando, setBuscando] = useState(false);
  const [erro, setErro] = useState('');

  function localizar(aoLocalizar: (posicao: Coordenadas) => void) {
    setErro('');
    if (!navigator.geolocation) {
      setErro('A localização está indisponível neste navegador.');
      return;
    }
    setBuscando(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setBuscando(false);
        aoLocalizar({ latitude: coords.latitude, longitude: coords.longitude });
      },
      ({ code }) => {
        setBuscando(false);
        setErro(
          code === 1
            ? 'Permita o acesso à localização nas configurações do navegador para usar o GPS.'
            : 'Não foi possível obter sua localização. Tente novamente.',
        );
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 },
    );
  }

  return { localizar, buscando, erro };
}
