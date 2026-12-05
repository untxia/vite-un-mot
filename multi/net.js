// Couche réseau du jeu « chacun son téléphone » — squelette, pas encore branché.
// Principe : le jeu parle à une interface unique `Net`. Aujourd'hui = LocalNet (un seul téléphone,
// comportement actuel). Demain = RealtimeNet (Supabase Realtime : Broadcast + Presence).
//
// Règle d'or : chaque téléphone reconnaît SA voix pendant SON tour et envoie le résultat.
// Le téléphone « hôte » tient l'état de la partie (qui joue, vies, scores) et le diffuse à tous.
//
// Événements échangés (type -> données) :
//   hello        {name, avatar, small}        un joueur rejoint
//   start        {mode, settings, order[]}    l'hôte lance la partie
//   round        {letter, theme | word}       nouvelle manche
//   turn         {playerId, sec}              c'est à ce joueur de parler
//   answer       {playerId, label, key}       réponse validée par le téléphone du joueur
//   timeout      {playerId}                   temps écoulé
//   state        {players[{id,name,lives,score}]}  état complet diffusé par l'hôte
//   over         {ranking[]}                  fin de partie

export class LocalNet {
  constructor(){ this.handlers = {}; }
  async join(){ return { code: null, isHost: true }; }
  on(type, fn){ (this.handlers[type] ||= []).push(fn); }
  send(type, data){ (this.handlers[type] || []).forEach(f => f(data)); }  // tout reste en local
  leave(){}
}

export class RealtimeNet {
  // supabase = createClient(URL, ANON_KEY) ; code = code du salon
  constructor(supabase, code, me){ this.sb = supabase; this.code = code; this.me = me; this.handlers = {}; }
  async join(isHost){
    this.channel = this.sb.channel('room:' + this.code, { config: { broadcast: { self: true }, presence: { key: this.me.id } } });
    this.channel.on('broadcast', { event: 'msg' }, ({ payload }) => (this.handlers[payload.type] || []).forEach(f => f(payload.data)));
    this.channel.on('presence', { event: 'sync' }, () => (this.handlers.presence || []).forEach(f => f(this.channel.presenceState())));
    await new Promise(res => this.channel.subscribe(s => s === 'SUBSCRIBED' && res()));
    await this.channel.track(this.me);
    return { code: this.code, isHost };
  }
  on(type, fn){ (this.handlers[type] ||= []).push(fn); }
  send(type, data){ this.channel.send({ type: 'broadcast', event: 'msg', payload: { type, data } }); }
  leave(){ this.channel && this.sb.removeChannel(this.channel); }
}

export const newRoomCode = () => {                // code facile à dicter : 4 lettres + 2 chiffres
  const L = 'BCDFGHJKLMNPRSTVZ'; let c = '';
  for (let i = 0; i < 4; i++) c += L[Math.floor(Math.random() * L.length)];
  return c + Math.floor(10 + Math.random() * 90);
};
