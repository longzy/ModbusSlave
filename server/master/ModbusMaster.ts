import ModbusRTU from 'modbus-serial';

export class ModbusMaster {
  private client: ModbusRTU;
  private connected: boolean = false;

  constructor() {
    this.client = new ModbusRTU();
  }

  async connect(host: string, port: number) {
    try {
      await this.client.connectTCP(host, { port });
      this.client.setTimeout(2000);
      this.connected = true;
      return { success: true };
    } catch (err) {
      this.connected = false;
      return { success: false, error: err instanceof Error ? err.message : String(err) };
    }
  }

  async disconnect() {
    this.client.close();
    this.connected = false;
  }

  async readRegisters(unitId: number, address: number, quantity: number, type: 'holding' | 'input' | 'coil' | 'discrete') {
    if (!this.connected) return { error: 'Not connected' };
    try {
      this.client.setID(unitId);
      if (type === 'holding') {
        const data = await this.client.readHoldingRegisters(address, quantity);
        return { data: data.data };
      } else if (type === 'input') {
        const data = await this.client.readInputRegisters(address, quantity);
        return { data: data.data };
      } else if (type === 'coil') {
        const data = await this.client.readCoils(address, quantity);
        return { data: data.data.map(b => b ? 1 : 0) };
      } else {
        const data = await this.client.readDiscreteInputs(address, quantity);
        return { data: data.data.map(b => b ? 1 : 0) };
      }
    } catch (err) {
      return { error: err instanceof Error ? err.message : String(err) };
    }
  }

  async writeRegister(unitId: number, address: number, value: number, type: 'holding' | 'coil') {
    if (!this.connected) return { error: 'Not connected' };
    try {
      this.client.setID(unitId);
      if (type === 'holding') {
        await this.client.writeRegister(address, value);
      } else {
        await this.client.writeCoil(address, value !== 0);
      }
      return { success: true };
    } catch (err) {
      return { error: err instanceof Error ? err.message : String(err) };
    }
  }
}
