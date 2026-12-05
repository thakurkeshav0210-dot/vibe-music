exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "public, max-age=60"
  };

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 503,
      headers,
      body: JSON.stringify({
        error: "Music search is not configured yet. The site owner must add YOUTUBE_API_KEY in Netlify environment variables."
      })
    };
  }

  const query = (event.queryStringParameters && event.queryStringParameters.q || "").trim();
  if (!query) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Please enter a song name." }) };
  }
  if (query.length > 120) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Search query is too long." }) };
  }

  try {
    const params = new URLSearchParams({
      part: "snippet",
      type: "video",
      videoEmbeddable: "true",
      videoSyndicated: "true",
      maxResults: "12",
      q: query,
      key: apiKey
    });
    const response = await fetch("https://www.googleapis.com/youtube/v3/search?" + params.toString());
    const data = await response.json();

    if (!response.ok) {
      const message = data && data.error && data.error.message
        ? data.error.message
        : "YouTube search request failed.";
      return { statusCode: response.status, headers, body: JSON.stringify({ error: message }) };
    }

    const items = (data.items || [])
      .filter(item => item.id && item.id.videoId && item.snippet)
      .map(item => ({
        videoId: item.id.videoId,
        title: item.snippet.title || "Untitled video",
        channel: item.snippet.channelTitle || "YouTube",
        thumbnail: (item.snippet.thumbnails &&
          ((item.snippet.thumbnails.medium && item.snippet.thumbnails.medium.url) ||
           (item.snippet.thumbnails.high && item.snippet.thumbnails.high.url) ||
           (item.snippet.thumbnails.default && item.snippet.thumbnails.default.url))) || ""
      }));

    return { statusCode: 200, headers, body: JSON.stringify({ items }) };
  } catch (error) {
    return {
      statusCode: 502,
      headers,
      body: JSON.stringify({ error: "Could not reach YouTube right now. Please try again." })
    };
  }
};
