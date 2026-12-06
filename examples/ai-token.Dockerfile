ARG PSC_NODE_IMAGE
FROM ${PSC_NODE_IMAGE}
WORKDIR /app
COPY ai-token-lab.mjs ai-token-agent.mjs ai-token-evaluate.mjs ./
USER node
