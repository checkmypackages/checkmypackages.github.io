# Vue 3 + TypeScript + Vite

This template should help get you started developing with Vue 3 and TypeScript in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about the recommended Project Setup and IDE Support in the [Vue Docs TypeScript Guide](https://vuejs.org/guide/typescript/overview.html#project-setup).

## Docker

Build and run the website locally:

```sh
docker build -t checkmypackages .
docker run --rm -p 8080:80 checkmypackages
```

Open http://localhost:8080. The image serves the production build with nginx.

The GitHub Actions build checks that the image can be built on pull requests. After the main-branch build and tests succeed, GitHub Actions publishes `<username>/checkmypackages:latest` and a tag containing the full Git commit SHA to Docker Hub. Manual runs publish only when run on `main`.

Before the first publish, add these repository secrets under **Settings → Secrets and variables → Actions**:

- `DOCKERHUB_USERNAME`: the Docker Hub username that owns the `checkmypackages` image repository.
- `DOCKERHUB_TOKEN`: a Docker Hub access token with permission to push to that repository.

Create the Docker Hub repository or ensure the token can create and push to it. Pull request builds do not publish images.
