PYTHON ?= python3
.PHONY: lint sim synth wave report cross
lint sim synth wave report cross:
	$(PYTHON) ../../tools/verify.py $@
