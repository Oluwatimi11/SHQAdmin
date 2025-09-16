#!/usr/bin/env bash

cd -P -- "$(dirname -- "$0")"/..

docker build -t gcr.io/konga-stage/shqadmin:latest -f Dockerfile.k8s . && \
gcloud docker -- push gcr.io/konga-stage/shqadmin:latest && \
kubectl delete -f k8s/staging/deployment.yaml && \
kubectl create -f k8s/staging/deployment.yaml