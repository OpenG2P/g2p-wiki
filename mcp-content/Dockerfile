# OpenG2P wiki content image: the knowledge the OpenG2P MCP server serves.
#
# Holds no server code. The MCP server's init container runs this image once to
# copy /content into the pod's /wiki volume.
#
#   docker build -f mcp-content/Dockerfile -t openg2p/openg2p-wiki-content:develop .

# Search embeddings must come from the same model the server queries with, so
# they are computed with the server image (published by g2p-advisor).
ARG MCP_SERVER_IMAGE=openg2p/openg2p-mcp-server:develop
FROM ${MCP_SERVER_IMAGE} AS embeddings
USER root
COPY wiki /wiki/wiki
RUN mkdir -p /out && WIKI_PATH=/wiki WIKI_EMBEDDINGS_PATH=/out/wiki-embeddings.json \
    node_modules/.bin/tsx --conditions=react-server scripts/build-embeddings.ts

FROM busybox:1.37
COPY wiki /content/wiki
COPY raw /content/raw
COPY workflows /content/workflows
COPY --from=embeddings /out /content/embeddings
CMD ["sh", "-c", "cp -R /content/. /wiki/ && echo 'wiki content copied to /wiki'"]
