const API_ORIGIN = "https://recado.mundocentral.online";

exports.handler = async function (event) {
  let params = event.queryStringParameters || {};
  if (event.httpMethod === "POST") {
    try {
      params = JSON.parse(event.body || "{}");
    } catch (error) {
      return { statusCode: 400, body: "Pedido inválido." };
    }
  } else {
    return { statusCode: 405, headers: { Allow: "POST" }, body: "Método não permitido." };
  }
  const nome = String(params.nome || "").toLowerCase();
  const registro = String(params.r || "");
  const crianca = Number.parseInt(params.c || "0", 10);

  if (!/^[a-z0-9-]{1,80}$/.test(nome)) {
    return { statusCode: 400, body: "Nome inválido." };
  }

  if (!/^[a-f0-9]{24}$/.test(registro) || !Number.isInteger(crianca) || crianca < 0 || crianca > 5) {
    return { statusCode: 401, body: "Prévia não autorizada." };
  }

  try {
    const passeUrl = new URL("/api/passe", API_ORIGIN);
    passeUrl.searchParams.set("r", registro);
    passeUrl.searchParams.set("c", String(crianca));
    const passeResponse = await fetch(passeUrl, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(8000)
    });
    if (!passeResponse.ok) {
      return { statusCode: 502, body: "Não foi possível autorizar o áudio." };
    }

    const passe = await passeResponse.json();
    if (!passe || typeof passe.p !== "string" || !passe.p) {
      return { statusCode: 502, body: "O serviço original não autorizou o áudio." };
    }

    const audioUrl = new URL(`/media/recado/voz2/nome/${nome}.mp3`, API_ORIGIN);
    audioUrl.searchParams.set("v", "2");
    audioUrl.searchParams.set("p", passe.p);
    const audioResponse = await fetch(audioUrl, {
      headers: { accept: "audio/mpeg" },
      signal: AbortSignal.timeout(12000)
    });
    if (!audioResponse.ok) {
      return { statusCode: audioResponse.status === 404 ? 404 : 502, body: "Áudio indisponível." };
    }

    const audio = Buffer.from(await audioResponse.arrayBuffer());
    return {
      statusCode: 200,
      headers: {
        "Content-Type": audioResponse.headers.get("content-type") || "audio/mpeg",
        "Cache-Control": "private, max-age=300",
        "X-Content-Type-Options": "nosniff"
      },
      body: audio.toString("base64"),
      isBase64Encoded: true
    };
  } catch (error) {
    return { statusCode: 502, body: "Falha ao carregar o áudio do nome." };
  }
};
