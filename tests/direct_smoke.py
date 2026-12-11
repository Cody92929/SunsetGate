"""Official GenLayer Direct Mode smoke checks (separate from the mocked unit host)."""
import json

def test_storage_schema_and_public_methods(direct_deploy, direct_vm):
    c=direct_deploy('contracts/sunset_gate.py')
    state=json.loads(c.get_state())
    assert state['current']==0
    assert state['provider'].lower()==str(direct_vm.sender).lower()
    assert state['policies']=={}
