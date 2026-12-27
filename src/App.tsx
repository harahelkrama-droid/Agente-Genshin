/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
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

// Character mapping for Enka icons and names
const CHARACTER_MAP: Record<number, { name: string; icon: string }> = {
  10000002: { name: 'Kamisato Ayaka', icon: 'Ayaka' },
  10000003: { name: 'Jean', icon: 'Jean' },
  10000006: { name: 'Lisa', icon: 'Lisa' },
  10000014: { name: 'Barbara', icon: 'Barbara' },
  10000015: { name: 'Kaeya', icon: 'Kaeya' },
  10000016: { name: 'Diluc', icon: 'Diluc' },
  10000020: { name: 'Razor', icon: 'Razor' },
  10000021: { name: 'Amber', icon: 'Amber' },
  10000022: { name: 'Venti', icon: 'Venti' },
  10000023: { name: 'Xiangling', icon: 'Xiangling' },
  10000024: { name: 'Beidou', icon: 'Beidou' },
  10000025: { name: 'Xingqiu', icon: 'Xingqiu' },
  10000026: { name: 'Xiao', icon: 'Xiao' },
  10000027: { name: 'Ningguang', icon: 'Ningguang' },
  10000029: { name: 'Klee', icon: 'Klee' },
  10000030: { name: 'Zhongli', icon: 'Zhongli' },
  10000031: { name: 'Fischl', icon: 'Fischl' },
  10000032: { name: 'Bennett', icon: 'Bennett' },
  10000033: { name: 'Tartaglia', icon: 'Tartaglia' },
  10000034: { name: 'Noelle', icon: 'Noelle' },
  10000035: { name: 'Qiqi', icon: 'Qiqi' },
  10000036: { name: 'Chongyun', icon: 'Chongyun' },
  10000037: { name: 'Ganyu', icon: 'Ganyu' },
  10000038: { name: 'Albedo', icon: 'Albedo' },
  10000039: { name: 'Diona', icon: 'Diona' },
  10000041: { name: 'Mona', icon: 'Mona' },
  10000042: { name: 'Keqing', icon: 'Keqing' },
  10000043: { name: 'Sucrose', icon: 'Sucrose' },
  10000044: { name: 'Xinyan', icon: 'Xinyan' },
  10000045: { name: 'Rosaria', icon: 'Rosaria' },
  10000046: { name: 'Hu Tao', icon: 'HuTao' },
  10000047: { name: 'Kaedehara Kazuha', icon: 'Kazuha' },
  10000048: { name: 'Yanfei', icon: 'Yanfei' },
  10000049: { name: 'Eula', icon: 'Eula' },
  10000050: { name: 'Raiden Shogun', icon: 'Raiden' },
  10000051: { name: 'Sayu', icon: 'Sayu' },
  10000052: { name: 'Yoimiya', icon: 'Yoimiya' },
  10000054: { name: 'Sangonomiya Kokomi', icon: 'Kokomi' },
  10000055: { name: 'Gorou', icon: 'Gorou' },
  10000056: { name: 'Arataki Itto', icon: 'Itto' },
  10000057: { name: 'Kujou Sara', icon: 'Sara' },
  10000058: { name: 'Shenhe', icon: 'Shenhe' },
  10000059: { name: 'Yun Jin', icon: 'YunJin' },
  10000060: { name: 'Yae Miko', icon: 'Yae' },
  10000062: { name: 'Kamisato Ayato', icon: 'Ayato' },
  10000063: { name: 'Yelan', icon: 'Yelan' },
  10000064: { name: 'Kirara', icon: 'Kirara' },
  10000066: { name: 'Shikanoin Heizou', icon: 'Heizou' },
  10000068: { name: 'Tighnari', icon: 'Tighnari' },
  10000069: { name: 'Collei', icon: 'Collei' },
  10000070: { name: 'Dori', icon: 'Dori' },
  10000071: { name: 'Cyno', icon: 'Cyno' },
  10000072: { name: 'Nilou', icon: 'Nilou' },
  10000073: { name: 'Nahida', icon: 'Nahida' },
  10000074: { name: 'Layla', icon: 'Layla' },
  10000075: { name: 'Wanderer', icon: 'Wanderer' },
  10000076: { name: 'Faruzan', icon: 'Faruzan' },
  10000077: { name: 'Yaoyao', icon: 'Yaoyao' },
  10000078: { name: 'Alhaitham', icon: 'Alhaitham' },
  10000079: { name: 'Dehya', icon: 'Dehya' },
  10000080: { name: 'Mika', icon: 'Mika' },
  10000081: { name: 'Kaveh', icon: 'Kaveh' },
  10000082: { name: 'Baizhu', icon: 'Baizhu' },
  10000084: { name: 'Lyney', icon: 'Lyney' },
  10000085: { name: 'Lynette', icon: 'Lynette' },
  10000086: { name: 'Freminet', icon: 'Freminet' },
  10000087: { name: 'Wriothesley', icon: 'Wriothesley' },
  10000088: { name: 'Neuvillette', icon: 'Neuvillette' },
  10000089: { name: 'Furina', icon: 'Furina' },
  10000090: { name: 'Charlotte', icon: 'Charlotte' },
  10000091: { name: 'Navia', icon: 'Navia' },
  10000092: { name: 'Chevreuse', icon: 'Chevreuse' },
  10000093: { name: 'Gaming', icon: 'Gaming' },
  10000094: { name: 'Xianyun', icon: 'Xianyun' },
  10000095: { name: 'Chiori', icon: 'Chiori' },
  10000096: { name: 'Arlecchino', icon: 'Arlecchino' },
  10000097: { name: 'Sethos', icon: 'Sethos' },
  10000098: { name: 'Clorinde', icon: 'Clorinde' },
  10000099: { name: 'Sigewinne', icon: 'Sigewinne' },
  10000100: { name: 'Emilie', icon: 'Emilie' },
  10000101: { name: 'Kinich', icon: 'Kinich' },
  10000102: { name: 'Mualani', icon: 'Mualani' },
  10000103: { name: 'Xilonen', icon: 'Xilonen' },
  10000104: { name: 'Chasca', icon: 'Chasca' },
  10000105: { name: 'Ororon', icon: 'Ororon' },
  10000106: { name: 'Mavuika', icon: 'Mavuika' },
  10000107: { name: 'Citlali', icon: 'Citlali' },
};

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
      avatarId: 10000050, // Raiden Shogun
      iconName: "UI_AvatarIcon_Raiden",
      propMap: { "4001": { val: 90 } },
      fightPropMap: { "20": 0.65, "22": 140.0, "23": 240, "28": 40, "5": 1750, "2000": 19000 },
      equipList: []
    },
    {
      avatarId: 10000046, // Hu Tao
      iconName: "UI_AvatarIcon_HuTao",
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
      avatarId: 10000058, // Shenhe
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
  const [isPrivateNotice, setIsPrivateNotice] = useState<boolean>(false);
  const [playerData, setPlayerData] = useState<any>(null);
  const [characters, setCharacters] = useState<CharacterBuildResult[]>([]);
  const [selectedChar, setSelectedChar] = useState<CharacterBuildResult | null>(null);

  const processAvatarList = (data: any) => {
    setPlayerData(data);
    if (data.avatarInfoList && Array.isArray(data.avatarInfoList)) {
      const evaluated: CharacterBuildResult[] = data.avatarInfoList.map((avatar: any) => {
        const avatarId = avatar.avatarId;
        
        // Extract icon name from avatar object or fallback to CHARACTER_MAP
        const rawIconName = avatar.iconName || avatar.flat?.iconName || '';
        let icon = 'TravelerBoy';
        if (rawIconName.startsWith('UI_AvatarIcon_')) {
          icon = rawIconName.replace('UI_AvatarIcon_', '');
        } else if (CHARACTER_MAP[avatarId]) {
          icon = CHARACTER_MAP[avatarId].icon;
        }

        // Extract name
        let name = CHARACTER_MAP[avatarId]?.name;
        if (!name) {
          // Format icon name as readable character name if not in static map
          name = icon.replace(/([A-Z])/g, ' $1').trim() || `Personagem #${avatarId}`;
        }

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

        if (!CHARACTER_MAP[avatarId] && !rawIconName) {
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
    if (!targetUid || targetUid.trim() === '') {
      setError('Por favor, insira um UID válido.');
      return;
    }

    setLoading(true);
    setError(null);
    setIsPrivateNotice(false);
    setSelectedChar(null);

    try {
      const res = await fetch(`/api/enka/${targetUid.trim()}`);
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 404) {
          setIsPrivateNotice(true);
        }
        throw new Error(data.error || 'UID não encontrado ou perfil privado / inexistente.');
      }

      localStorage.setItem('genshin_last_uid', targetUid.trim());
      processAvatarList(data);
    } catch (err: any) {
      setError(err.message || 'Erro ao conectar com o Enka.Network');
      setCharacters([]);
    } finally {
      setLoading(false);
    }
  };

  const loadDemoData = () => {
    setError(null);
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
            {isPrivateNotice && (
              <div className="mt-2 pt-3 border-t border-red-800/40 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-300">Quer testar o avaliador mesmo com o perfil privado?</span>
                <button
                  type="button"
                  onClick={loadDemoData}
                  className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Carregar Dados de Exemplo (Demo)
                </button>
              </div>
            )}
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
                        <img
                          src={`https://enka.network/ui/UI_AvatarIcon_${char.icon}.png`}
                          alt={char.name}
                          className="w-full h-full object-cover"
                          onError={(e: any) => {
                            e.target.src = `https://enka.network/ui/UI_AvatarIcon_TravelerBoy.png`;
                          }}
                        />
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
                      <img
                        src={`https://enka.network/ui/UI_AvatarIcon_${selectedChar.icon}.png`}
                        alt={selectedChar.name}
                        className="w-full h-full object-cover"
                      />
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
