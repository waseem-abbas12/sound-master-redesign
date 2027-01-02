import React, { useMemo, useState } from 'react';
import { Car, CheckCircle2, RotateCcw, Sparkles, X } from 'lucide-react';
import { VEHICLE_MAKES } from '../data/vehicles';
import { GarageSelection, VehicleOption } from '../types';

interface GarageModalProps {
  open: boolean;
  vehicles: VehicleOption[];
  currentGarage: GarageSelection | null;
  onClose: () => void;
  onSelectGarage: (selection: GarageSelection | null) => void;
}

export const GarageModal: React.FC<GarageModalProps> = ({
  open,
  vehicles,
  currentGarage,
  onClose,
  onSelectGarage,
}) => {
  const [selectedMake, setSelectedMake] = useState<string>(currentGarage?.make || '');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    currentGarage?.vehicleId || ''
  );
  const [selectedTrim, setSelectedTrim] = useState<string>(currentGarage?.trim || '');

  const modelsForMake = useMemo(() => {
    if (!selectedMake) return [];
    return vehicles.filter((v) => v.make === selectedMake);
  }, [selectedMake, vehicles]);

  const activeVehicle = useMemo(
    () => vehicles.find((v) => v.id === selectedVehicleId) || null,
    [selectedVehicleId, vehicles]
  );

  const popularVehicles = useMemo(() => vehicles.filter((v) => v.popular), [vehicles]);

  if (!open) return null;

  const handleMakePick = (make: string) => {
    setSelectedMake(make);
    const matches = vehicles.filter((v) => v.make === make);
    if (matches.length === 1) {
      setSelectedVehicleId(matches[0].id);
      setSelectedTrim(matches[0].trims[0]);
    } else {
      setSelectedVehicleId('');
      setSelectedTrim('');
    }
  };

  const handleVehiclePick = (id: string) => {
    setSelectedVehicleId(id);
    const found = vehicles.find((v) => v.id === id);
    setSelectedTrim(found ? found.trims[0] : '');
  };

  const handleQuickPick = (vehicleId: string) => {
    const found = vehicles.find((v) => v.id === vehicleId);
    if (!found) return;
    onSelectGarage({
      vehicleId: found.id,
      make: found.make,
      model: found.model,
      generation: found.generation,
      trim: found.trims[0],
    });
    onClose();
  };

  const handleSave = () => {
    if (!activeVehicle) return;
    onSelectGarage({
      vehicleId: activeVehicle.id,
      make: activeVehicle.make,
      model: activeVehicle.model,
      generation: activeVehicle.generation,
      trim: selectedTrim || activeVehicle.trims[0],
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#E5E5EA] overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 bg-[#0B0C0E] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#C99A1C]/15 border border-[#C99A1C]/40 flex items-center justify-center">
              <Car className="w-5 h-5 text-[#E8C868]" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg leading-tight">
                My Garage — Guaranteed Fitment Engine
              </h2>
              <p className="text-xs text-white/70 mt-0.5">
                Pick your exact Pakistani vehicle once. Every panel, coupler &amp; TPE mat filters automatically.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Quick Select Popular Islamabad/Pakistan Vehicles */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#6E6E73] mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-[#C99A1C]" />
              Popular Vehicles in Islamabad &amp; Lahore
            </div>
            <div className="flex flex-wrap gap-2">
              {popularVehicles.map((v) => (
                <button
                  key={v.id}
                  onClick={() => handleQuickPick(v.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                    currentGarage?.vehicleId === v.id
                      ? 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'bg-[#F5F5F7] text-[#161618] border-[#E5E5EA] hover:border-[#161618]'
                  }`}
                >
                  {v.make} {v.model} ({v.years})
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#E5E5EA] pt-5 space-y-4">
            {/* Step 1: Make */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73] mb-2">
                1. Select Make
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {VEHICLE_MAKES.map((make) => (
                  <button
                    key={make}
                    onClick={() => handleMakePick(make)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      selectedMake === make
                        ? 'bg-[#161618] text-white border-[#161618]'
                        : 'bg-white text-[#161618] border-[#E5E5EA] hover:bg-[#F5F5F7]'
                    }`}
                  >
                    {make}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Model & Generation */}
            {selectedMake && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73] mb-2">
                  2. Select {selectedMake} Model &amp; Generation
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {modelsForMake.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => handleVehiclePick(v.id)}
                      className={`p-3 rounded-2xl text-left border transition-all cursor-pointer ${
                        selectedVehicleId === v.id
                          ? 'bg-[#F0FDFA] border-[#0F766E] ring-1 ring-[#0F766E]'
                          : 'bg-[#F5F5F7]/70 border-[#E5E5EA] hover:border-[#161618]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display font-bold text-sm text-[#161618]">
                          {v.make} {v.model}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-[#E5E5EA] text-[#6E6E73]">
                          {v.segment}
                        </span>
                      </div>
                      <div className="text-xs text-[#6E6E73] mt-1">{v.generation}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Trim / Audio Qualification */}
            {activeVehicle && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73] mb-2">
                  3. Confirm Variant / Audio Spec (For Exact Coupler Match)
                </label>
                <div className="flex flex-wrap gap-2">
                  {activeVehicle.trims.map((trim) => (
                    <button
                      key={trim}
                      onClick={() => setSelectedTrim(trim)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                        selectedTrim === trim
                          ? 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-white text-[#161618] border-[#E5E5EA] hover:bg-[#F5F5F7]'
                      }`}
                    >
                      {selectedTrim === trim && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {trim}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#F5F5F7] border-t border-[#E5E5EA] flex items-center justify-between gap-3">
          {currentGarage ? (
            <button
              onClick={() => {
                onSelectGarage(null);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6E73] hover:text-[#D92D20] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear Saved Vehicle
            </button>
          ) : (
            <span className="text-xs text-[#6E6E73]">
              Saved automatically for this browser session
            </span>
          )}

          <button
            disabled={!activeVehicle}
            onClick={handleSave}
            className="px-5 py-2.5 rounded-full bg-[#161618] text-white text-sm font-semibold disabled:opacity-40 hover:bg-[#2c2c30] transition-colors cursor-pointer"
          >
            Lock In My Vehicle
          </button>
        </div>
      </div>
    </div>
  );
};
