# Mirrors the target names used across Insider repos (setup/run/test/coverage/format/style-check).
.PHONY: setup run build test coverage format style-check frames-placeholder

setup:
	npm install

run:
	npm run dev

build:
	npm run build

test:
	npm run test

coverage:
	npm run coverage

format:
	npm run format

style-check:
	npm run style-check

frames-placeholder:
	npm run frames:placeholder
