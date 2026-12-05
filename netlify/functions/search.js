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
      body: JSON.stringify({ error: "YouTube API is not configured." })
    };
  }

  const query = (event.queryStringParameters?.q || "").trim();

  if (!query || query.length > 120) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: "Invalid search query." })
    };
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

    const response = await fetch(
      "https://www.googleapis.com/youtube/v3/search?" + params
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({
          error: data.error?.message || "YouTube search failed."
        })
      };
    }

    const items = (data.items || [])
      .filter(item => item.id?.videoId && item.snippet)
      .map(item => ({
        videoId: item.id.videoId,
        title: item.snippet.title,
        channel: item.snippet.channelTitle,
        thumbnail: item.snippet.thumbnails?.medium?.url || ""
      }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ items })
    };

  } catch (error) {
    return {
      statusCode: 502,
      headers,
      body: JSON.stringify({ error: "YouTube is temporarily unavailable." })
    };
  }
};
