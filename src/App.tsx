/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { CHARACTER_MAP } from './characters.ts';
import { Search, ShieldAlert, CheckCircle2, AlertTriangle, XCircle, HelpCircle, User, Award, RefreshCw, Sparkles } from 'lucide-react';

interface CharacterBuildResult {
  avatarId: number;
  name: string;
  icon: string;
  level: number;
  quality: 'green' | 'yellow' | 'red' | 'gray';
  issues: string[];
  stats: {
    critRate: number;
    critDmg: number;
    er: number;
    em: number;
    atk: number;
    hp: number;
    def: number;
  };
}

// The game and Enka use the same internal UI_* filenames. Keep the complete
// icon name here so names such as Noel, Hutao and Shougun are not guessed.
function iconFileName(icon: string): string {
  return icon.replace(/^UI_AvatarIcon_/, '').replace(/\.png$/i, '');
}

function avatarSourceUrls(icon: string): string[] {
  const fileName = iconFileName(icon);
  if (!fileName) return [];

  const fullName = `UI_AvatarIcon_${fileName}`;
  return [
    `https://enka.network/ui/${fullName}.png`,
    // Mirrors use the same filenames and help when Enka is unavailable.
    `https://static.nanoka.cc/gi/UI/${fullName}.webp`,
    `https://gi.yatta.moe/assets/UI/${fullName}.png`,
  ];
}

// Try each CDN once, then show a styled placeholder instead of a broken image
// or an infinite onError loop. The attempt is keyed by icon so selecting a new
// character does not inherit the previous character's failure state.
function AvatarImage({
  icon,
  name,
  className,
}: {
  icon: string;
  name: string;
  className?: string;
}) {
  const [failure, setFailure] = useState<{ icon: string; attempt: number } | null>(null);
  const sources = avatarSourceUrls(icon);
  const attempt = failure?.icon === icon ? failure.attempt : 0;
  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?';

  if (!sources.length || attempt >= sources.length) {
    return (
      <div
        className={`${className ?? 'w-full h-full'} flex items-center justify-center bg-gradient-to-br from-slate-700 to-slate-900 text-amber-400 font-bold text-center select-none`}
        role="img"
        aria-label={name}
        title={name}
      >
        {initials}
      </div>
    );
  }

  const source = sources[attempt];
  return (
    <img
      key={source}
      src={source}
      alt={name}
      className={className ?? 'w-full h-full object-cover'}
      referrerPolicy="no-referrer"
      onError={() => setFailure({ icon, attempt: attempt + 1 })}
    />
  );
}

function isGitHubPagesHost(): boolean {
  return typeof window !== 'undefined' && /(^|\.)github\.io$/.test(window.location.hostname);
}

const configuredEnkaApiUrl = import.meta.env.VITE_ENKA_API_URL?.trim();
const enkaApiBase = configuredEnkaApiUrl
  ? configuredEnkaApiUrl.replace(/\/+$/, '')
  : '/api/enka';

// Demo mock data in case Enka returns 404
const DEMO_DATA = {
  playerInfo: {
    nickname: "Pecorine125",
    level: 60,
    worldLevel: 8,
    finishAchievementNum: 820,
    towerFloorIndex: 12,
    towerLevelIndex: 3
  },
  avatarInfoList: [
    {
      avatarId: 10000052, // Raiden Shogun
      iconName: "UI_AvatarIcon_Shougun",
      propMap: { "4001": { val: 90 } },
      fightPropMap: { "20": 0.65, "22": 140.0, "23": 240, "28": 40, "5": 1750, "2000": 19000 },
      equipList: []
    },
    {
      avatarId: 10000046, // Hu Tao
      iconName: "UI_AvatarIcon_Hutao",
      propMap: { "4001": { val: 90 } },
      fightPropMap: { "20": 0.70, "22": 195.0, "23": 100, "28": 150, "5": 1300, "2000": 33000 },
      equipList: []
    },
    {
      avatarId: 10000032, // Bennett
      iconName: "UI_AvatarIcon_Bennett",
      propMap: { "4001": { val: 90 } },
      fightPropMap: { "20": 0.35, "22": 80.0, "23": 250, "28": 30, "5": 1200, "2000": 28000 },
      equipList: []
    },
    {
      avatarId: 10000055, // Gorou
      iconName: "UI_AvatarIcon_Gorou",
      propMap: { "4001": { val: 80 } },
      fightPropMap: { "20": 0.25, "22": 60.0, "23": 220, "28": 10, "5": 1000, "2000": 18000 },
      equipList: []
    },
    {
      avatarId: 10000063, // Shenhe
      iconName: "UI_AvatarIcon_Shenhe",
      propMap: { "4001": { val: 90 } },
      fightPropMap: { "20": 0.20, "22": 50.0, "23": 190, "28": 20, "5": 1100, "2000": 20000 },
      equipList: []
    },
    {
      avatarId: 10000043, // Sucrose
      iconName: "UI_AvatarIcon_Sucrose",
      propMap: { "4001": { val: 90 } },
      fightPropMap: { "20": 0.20, "22": 50.0, "23": 170, "28": 950, "5": 900, "2000": 17000 },
      equipList: []
    }
  ]
};

export default function App() {
  const [uid, setUid] = useState<string>(() => {
    return localStorage.getItem('genshin_last_uid') || '688517933';
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPrivateNotice, setIsPrivateNotice] = useState<boolean>(false);
  const [playerData, setPlayerData] = useState<any>(null);
  const [characters, setCharacters] = useState<CharacterBuildResult[]>([]);
  const [selectedChar, setSelectedChar] = useState<CharacterBuildResult | null>(null);

  const processAvatarList = (data: any) => {
    setPlayerData(data);
    if (data.avatarInfoList && Array.isArray(data.avatarInfoList)) {
      const evaluated: CharacterBuildResult[] = data.avatarInfoList.map((avatar: any) => {
        const avatarId = avatar.avatarId;
        const character = CHARACTER_MAP[avatarId];

        // Prefer the icon supplied by the API; otherwise use the official ID mapping.
        const apiIconName = avatar.iconName || avatar.flat?.iconName || '';
        const icon = apiIconName || character?.icon || '';

        // Keep the official name when available. Unknown avatars get a readable
        // fallback and, importantly, no invented Traveler image URL.
        let name = character?.name;
        if (!name && icon) {
          const iconName = iconFileName(icon);
          name = iconName.replace(/([A-Z])/g, ' $1').trim();
        }
        if (!name) name = `Personagem #${avatarId}`;

        const fightProps = avatar.fightPropMap || {};
        const critRate = (fightProps['20'] || 0) * 100;
        const critDmg = (fightProps['22'] || 0) * 100;
        const er = (fightProps['23'] || 0) * 100;
        const em = fightProps['28'] || 0;
        const atk = fightProps['5'] || 0;
        const hp = fightProps['2000'] || 0;
        const def = fightProps['3000'] || 0;

        // Evaluation logic (preserved as requested)
        const issues: string[] = [];
        let quality: 'green' | 'yellow' | 'red' | 'gray' = 'green';

        if (!character && !apiIconName) {
          quality = 'gray';
          issues.push('Personagem ainda não cadastrado no banco de builds.');
        } else {
          if (critRate < 50) {
            issues.push(`Taxa Crítica baixa: ${critRate.toFixed(1)}%, tenta chegar em 60%+`);
          }
          if (critDmg < 100) {
            issues.push(`Dano Crítico baixo: ${critDmg.toFixed(1)}%, tenta chegar em 120%+`);
          }
          if (critRate > 0 && critDmg > 0 && (critRate * 2 + critDmg) < 140) {
            issues.push(`Proporção Crítica fraca (Taxa x2 + Dano = ${(critRate * 2 + critDmg).toFixed(0)}), recomendado 160+`);
          }

          if (issues.length === 0) {
            quality = 'green';
          } else if (issues.length === 1) {
            quality = 'yellow';
          } else {
            quality = 'red';
          }
        }

        return {
          avatarId,
          name,
          icon,
          level: avatar.propMap?.['4001']?.val || 90,
          quality,
          issues,
          stats: { critRate, critDmg, er, em, atk, hp, def }
        };
      });

      setCharacters(evaluated);
      if (evaluated.length > 0) {
        setSelectedChar(evaluated[0]);
      }
    } else {
      setCharacters([]);
    }
  };

  const fetchProfile = async (targetUid: string) => {
    const normalizedUid = targetUid.trim();
    setNotice(null);

    if (!normalizedUid) {
      setError('Por favor, insira um UID válido.');
      return;
    }

    setLoading(true);
    setError(null);
    setIsPrivateNotice(false);
    setSelectedChar(null);

    // GitHub Pages is static and has no Express proxy. Enka also does not
    // allow browser CORS requests, so show the demo unless a serverless proxy
    // URL was supplied at build time.
    if (isGitHubPagesHost() && !configuredEnkaApiUrl) {
      processAvatarList(DEMO_DATA);
      localStorage.setItem('genshin_last_uid', normalizedUid);
      setNotice('Modo demo: o GitHub Pages não possui o proxy do Enka. Para consultar UIDs reais, use a versão com backend.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${enkaApiBase}/${encodeURIComponent(normalizedUid)}`, {
        headers: { Accept: 'application/json' },
      });
      const responseText = await res.text();
      let data: any;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error('O servidor retornou uma resposta inválida. Use o modo demo ou tente novamente.');
      }

      if (!res.ok) {
        if (res.status === 404) {
          setIsPrivateNotice(true);
        }
        throw new Error(data?.error || data?.message || 'UID não encontrado ou perfil privado / inexistente.');
      }

      if (!data || typeof data !== 'object') {
        throw new Error('O Enka.Network retornou dados inválidos.');
      }

      localStorage.setItem('genshin_last_uid', normalizedUid);
      processAvatarList(data);
    } catch (err: any) {
      const message = err instanceof Error ? err.message : '';
      setError(
        message === 'Failed to fetch'
          ? 'Não foi possível conectar com o Enka.Network. Verifique sua conexão e tente novamente.'
          : message || 'Erro ao conectar com o Enka.Network'
      );
      setCharacters([]);
    } finally {
      setLoading(false);
    }
  };

  const loadDemoData = () => {
    setError(null);
    setNotice(null);
    setIsPrivateNotice(false);
    processAvatarList(DEMO_DATA);
    localStorage.setItem('genshin_last_uid', uid);
  };

  // Auto-fetch on mount with default or saved UID
  useEffect(() => {
    if (uid) {
      fetchProfile(uid);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProfile(uid);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 py-4 px-6 shadow-md">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/30 text-amber-400">
              <Award className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-wide text-white">Avaliador de Builds de Genshin Impact</h1>
              <p className="text-xs text-slate-400">Análise de vitrine via Enka.Network</p>
            </div>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={uid}
                onChange={(e) => setUid(e.target.value)}
                placeholder="UID (ex: 688517933)"
                className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-medium text-sm rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer shadow-lg shadow-amber-900/25"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              Buscar
            </button>
          </form>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 flex flex-col gap-6">
        {notice && (
          <div
            role="status"
            className="bg-amber-950/40 border border-amber-800/60 rounded-xl p-4 text-amber-200 flex items-start gap-3"
          >
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
            <p className="text-sm">{notice}</p>
          </div>
        )}

        {error && (
          <div className="bg-red-950/40 border border-red-800/60 rounded-xl p-5 text-red-300 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-6 h-6 text-red-400 shrink-0" />
              <div>
                <p className="font-semibold">{error}</p>
                {isPrivateNotice && (
                  <p className="text-xs text-red-300/80 mt-1">
                    No Genshin Impact, a API do Enka só consegue ler contas cuja opção <strong>"Exibir Detalhes dos Personagens"</strong> esteja ativada no perfil do jogo (Vitrine de Personagens pública).
                  </p>
                )}
              </div>
            </div>
            <div className="mt-2 pt-3 border-t border-red-800/40 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-300">
                {isPrivateNotice
                  ? 'Quer testar o avaliador mesmo com o perfil privado?'
                  : 'Não foi possível carregar o perfil. Você pode testar com dados de exemplo.'}
              </span>
              <button
                type="button"
                onClick={loadDemoData}
                className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" /> Carregar Dados de Exemplo (Demo)
              </button>
            </div>
          </div>
        )}

        {playerData?.playerInfo && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-amber-400 flex items-center gap-2">
                <span>{playerData.playerInfo.nickname}</span>
                <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-normal">
                  WL {playerData.playerInfo.worldLevel || 8}
                </span>
              </h2>
              <p className="text-xs text-slate-400">UID: {uid} • Nível de Aventura: {playerData.playerInfo.level}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={loadDemoData}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-700"
                title="Carregar personagens de demonstração"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Modo Demo
              </button>
              <div className="flex gap-4 text-xs text-slate-300 bg-slate-950/60 px-4 py-2 rounded-lg border border-slate-800">
                <div>Conquistas: <span className="font-semibold text-white">{playerData.playerInfo.finishAchievementNum || 0}</span></div>
                <div>Personagens: <span className="font-semibold text-white">{characters.length}</span></div>
              </div>
            </div>
          </div>
        )}

        {loading && !playerData && (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-400">
            <RefreshCw className="w-8 h-8 animate-spin text-amber-500" />
            <p className="text-sm">Buscando dados da vitrine no Enka.Network...</p>
          </div>
        )}

        {!loading && characters.length > 0 && (
          <div className="flex flex-col gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
                Personagens na Vitrine (Clique para ver a avaliação detalhada)
              </h3>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3">
                {characters.map((char) => {
                  let borderColor = 'border-slate-600';
                  if (char.quality === 'green') borderColor = 'border-emerald-500 shadow-emerald-500/20';
                  if (char.quality === 'yellow') borderColor = 'border-amber-400 shadow-amber-400/20';
                  if (char.quality === 'red') borderColor = 'border-rose-600 shadow-rose-600/20';
                  if (char.quality === 'gray') borderColor = 'border-slate-500 shadow-slate-500/10';

                  const isSelected = selectedChar?.avatarId === char.avatarId;

                  return (
                    <button
                      key={char.avatarId}
                      onClick={() => setSelectedChar(char)}
                      className={`relative group rounded-xl p-1 bg-slate-900 border-[8px] ${borderColor} transition-all duration-200 cursor-pointer hover:scale-105 shadow-lg ${
                        isSelected ? 'ring-4 ring-amber-400 scale-105' : ''
                      }`}
                      title={char.name}
                    >
                      <div className="aspect-square bg-slate-800 rounded-lg overflow-hidden flex items-center justify-center">
                        <AvatarImage icon={char.icon} name={char.name} />
                      </div>
                      <div className="absolute bottom-1 right-1 bg-slate-950/80 text-[10px] font-bold px-1 rounded text-white">
                        {char.level}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Character Evaluation Panel */}
            {selectedChar && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row gap-6">
                <div className="flex flex-col items-center md:items-start md:w-72 shrink-0 gap-4 border-b md:border-b-0 md:border-r border-slate-800 pb-6 md:pb-0 md:pr-6">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-2xl bg-slate-800 overflow-hidden border-2 border-amber-500/50 shadow-md">
                      <AvatarImage icon={selectedChar.icon} name={selectedChar.name} />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-white">{selectedChar.name}</h4>
                      <p className="text-xs text-slate-400">Nível {selectedChar.level}</p>
                      <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold">
                        {selectedChar.quality === 'green' && (
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Build Correta
                          </span>
                        )}
                        {selectedChar.quality === 'yellow' && (
                          <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" /> No caminho certo
                          </span>
                        )}
                        {selectedChar.quality === 'red' && (
                          <span className="bg-rose-500/10 text-rose-400 border border-rose-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" /> Build Incorreta
                          </span>
                        )}
                        {selectedChar.quality === 'gray' && (
                          <span className="bg-slate-700/30 text-slate-300 border border-slate-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <HelpCircle className="w-3.5 h-3.5" /> Não cadastrado
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Summary Stats */}
                  <div className="w-full grid grid-cols-2 gap-2 text-xs bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div>Taxa Crít: <span className="font-bold text-amber-400">{selectedChar.stats.critRate.toFixed(1)}%</span></div>
                    <div>Dano Crít: <span className="font-bold text-amber-400">{selectedChar.stats.critDmg.toFixed(1)}%</span></div>
                    <div>Rec. Energia: <span className="font-bold text-slate-200">{selectedChar.stats.er.toFixed(1)}%</span></div>
                    <div>Prof. Elemental: <span className="font-bold text-slate-200">{selectedChar.stats.em.toFixed(0)}</span></div>
                    <div>ATQ: <span className="font-bold text-slate-200">{selectedChar.stats.atk.toFixed(0)}</span></div>
                    <div>HP: <span className="font-bold text-slate-200">{selectedChar.stats.hp.toFixed(0)}</span></div>
                  </div>
                </div>

                {/* Priority Issues & Recommendations */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                      Relatório de Prioridade de Melhorias
                    </h4>

                    {selectedChar.issues.length === 0 ? (
                      <div className="bg-emerald-950/20 border border-emerald-800/40 rounded-xl p-5 text-emerald-300 flex items-center gap-4">
                        <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0" />
                        <div>
                          <p className="font-semibold">Parabéns! Build Correta.</p>
                          <p className="text-xs text-emerald-400/80 mt-1">
                            Este personagem está com estatísticas excelentes e bem otimizadas.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <ol className="flex flex-col gap-2.5">
                        {selectedChar.issues.map((issue, index) => (
                          <li
                            key={index}
                            className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5 text-sm flex items-start gap-3 shadow-inner"
                          >
                            <span className="bg-amber-500/20 text-amber-400 font-bold text-xs w-6 h-6 rounded-full flex items-center justify-center shrink-0 border border-amber-500/30">
                              {index + 1}
                            </span>
                            <span className="text-slate-200 pt-0.5">{issue}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800 text-xs text-slate-500 flex justify-between items-center">
                    <span>ID do Avatar: {selectedChar.avatarId}</span>
                    <span>Avaliação automatizada Enka.Network</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
