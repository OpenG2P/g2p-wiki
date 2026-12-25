# OpenG2P wiki content image: the knowledge the OpenG2P MCP server serves.
#
# Holds no server code. The MCP server's init container runs this image once to
# copy /content into the pod's /wiki volume.
#
#   docker build -f mcp-content/Dockerfile -t openg2p/openg2p-wiki-content:develop .

# Search embeddings, computed with the server's own code and model so that they
# match the queries it makes.
FROM node:22-bookworm-slim AS embeddings
WORKDIR /app
COPY mcp-server/package.json mcp-server/package-lock.json ./
RUN npm ci --no-audit --no-fund && npm cache clean --force
COPY mcp-server/tsconfig.json ./
COPY mcp-server/src ./src
COPY wiki /wiki/wiki
RUN WIKI_PATH=/wiki WIKI_EMBEDDINGS_PATH=/out/wiki-embeddings.json node_modules/.bin/tsx src/build-embeddings.ts

FROM busybox:1.37
COPY wiki /content/wiki
COPY raw /content/raw
COPY workflows /content/workflows
COPY --from=embeddings /out /content/embeddings
CMD ["sh", "-c", "cp -R /content/. /wiki/ && echo 'wiki content copied to /wiki'"]
