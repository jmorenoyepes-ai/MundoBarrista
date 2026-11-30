// ============================================
// MundoBarrista — Script de Pruebas de Caché y Adaptador
// Ejecutar: pnpm test:cache
// ============================================

import { footballService, ApiFootballProvider } from '../src/lib/football-service';
import { clearFootballCache, getRedisHealth, redis } from '../src/lib/redis';

async function runTests() {
  console.log('🧪 Iniciando pruebas de Sprint 5 (Adaptador Híbrido + Caché Redis)...\n');

  const info = footballService.getServiceInfo();
  console.log('1️⃣  Configuración del servicio:', info);

  const healthBefore = await getRedisHealth();
  console.log(
    `2️⃣  Estado de Redis: ${healthBefore.connected ? 'CONECTADO' : 'OFFLINE (Fallback seguro)'} | Latencia: ${healthBefore.latencyMs ?? 'N/A'} ms`
  );

  // Limpiar caché para prueba limpia
  await clearFootballCache();

  // Prueba 1: Partidos Jornada 10 (1ra vs 2da llamada)
  const m1 = await footballService.getMatchesWithMeta({ matchday: 10 });
  const m2 = await footballService.getMatchesWithMeta({ matchday: 10 });
  console.log(
    `3️⃣  Prueba Partidos J10 -> 1ra: ${m1.cacheStatus} (${m1.durationMs}ms, TTL ${m1.ttlSeconds}s) | 2da: ${m2.cacheStatus} (${m2.durationMs}ms)`
  );

  // Prueba 2: Tabla de posiciones (1ra vs 2da llamada)
  const s1 = await footballService.getStandingsWithMeta();
  const s2 = await footballService.getStandingsWithMeta();
  console.log(
    `4️⃣  Prueba Posiciones -> 1ra: ${s1.cacheStatus} (${s1.durationMs}ms, TTL ${s1.ttlSeconds}s) | 2da: ${s2.cacheStatus} (${s2.durationMs}ms)`
  );

  // Prueba 3: Verificar fallback seguro de ApiFootballProvider cuando USE_MOCK_DATA=false sin API Key
  const apiProvider = new ApiFootballProvider();
  const apiMatches = await apiProvider.getMatches({ matchday: 10 });
  console.log(
    `5️⃣  Prueba ApiFootballProvider (fallback seguro sin key): ${apiMatches.length} partidos retornados correctamente`
  );

  // Validaciones
  if (m1.data.length !== 10 || s1.data.length !== 20 || apiMatches.length !== 10) {
    throw new Error('❌ Falló la validación de cantidad de registros retornados');
  }

  console.log('\n✅ Todas las pruebas del Sprint 5 pasaron exitosamente.');
  redis.disconnect();
  process.exit(0);
}

runTests().catch((err) => {
  console.error(err);
  redis.disconnect();
  process.exit(1);
});
