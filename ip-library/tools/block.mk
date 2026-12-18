ifeq ($(OS),Windows_NT)
PYTHON ?= python
else
PYTHON ?= python3
endif
.PHONY: lint sim synth wave report cross
lint sim synth wave report cross:
	$(PYTHON) ../../tools/verify.py $@
