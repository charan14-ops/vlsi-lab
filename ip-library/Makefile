ifeq ($(OS),Windows_NT)
PYTHON ?= python
else
PYTHON ?= python3
endif
BLOCKS := $(patsubst %/,%,$(wildcard blocks/*/))
ifeq ($(strip $(BLOCKS)),)
$(error No RTL blocks found)
endif

.PHONY: verify unit lint sim synth wave report cross
verify: unit report
unit:
	$(PYTHON) -m unittest discover -s tools -v
lint sim synth wave report cross:
	$(foreach block,$(BLOCKS),$(MAKE) -C $(block) $@ && )echo All blocks passed $@
