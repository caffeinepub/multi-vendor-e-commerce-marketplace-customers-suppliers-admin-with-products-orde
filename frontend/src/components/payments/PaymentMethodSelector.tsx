import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useState } from 'react';
import type { PaymentMethod } from '../../backend';

interface PaymentMethodSelectorProps {
  value: PaymentMethod | null;
  onChange: (method: PaymentMethod) => void;
}

export default function PaymentMethodSelector({ value, onChange }: PaymentMethodSelectorProps) {
  const [selectedType, setSelectedType] = useState<'cod' | 'mobile' | 'bank'>('cod');
  const [mobileProvider, setMobileProvider] = useState('');
  const [mobileReference, setMobileReference] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankReference, setBankReference] = useState('');

  const handleTypeChange = (type: 'cod' | 'mobile' | 'bank') => {
    setSelectedType(type);
    
    if (type === 'cod') {
      onChange({ __kind__: 'cashOnDelivery', cashOnDelivery: null });
    } else if (type === 'mobile') {
      onChange({
        __kind__: 'mobileMoney',
        mobileMoney: {
          provider: mobileProvider || 'M-Pesa',
          reference: mobileReference || undefined,
        },
      });
    } else {
      onChange({
        __kind__: 'bankTransfer',
        bankTransfer: {
          bankName: bankName || 'Bank',
          reference: bankReference || undefined,
        },
      });
    }
  };

  const handleMobileChange = () => {
    onChange({
      __kind__: 'mobileMoney',
      mobileMoney: {
        provider: mobileProvider || 'M-Pesa',
        reference: mobileReference || undefined,
      },
    });
  };

  const handleBankChange = () => {
    onChange({
      __kind__: 'bankTransfer',
      bankTransfer: {
        bankName: bankName || 'Bank',
        reference: bankReference || undefined,
      },
    });
  };

  return (
    <div className="space-y-4">
      <Label>Payment Method</Label>
      <RadioGroup value={selectedType} onValueChange={(v) => handleTypeChange(v as any)}>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="cod" id="cod" />
              <Label htmlFor="cod" className="flex-1 cursor-pointer font-normal">
                Cash on Delivery
              </Label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="mobile" id="mobile" />
              <Label htmlFor="mobile" className="flex-1 cursor-pointer font-normal">
                Mobile Money
              </Label>
            </div>
            {selectedType === 'mobile' && (
              <div className="ml-6 space-y-2">
                <Input
                  placeholder="Provider (e.g., M-Pesa, Airtel Money)"
                  value={mobileProvider}
                  onChange={(e) => {
                    setMobileProvider(e.target.value);
                    handleMobileChange();
                  }}
                />
                <Input
                  placeholder="Transaction Reference (optional)"
                  value={mobileReference}
                  onChange={(e) => {
                    setMobileReference(e.target.value);
                    handleMobileChange();
                  }}
                />
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="bank" id="bank" />
              <Label htmlFor="bank" className="flex-1 cursor-pointer font-normal">
                Bank Transfer
              </Label>
            </div>
            {selectedType === 'bank' && (
              <div className="ml-6 space-y-2">
                <Input
                  placeholder="Bank Name"
                  value={bankName}
                  onChange={(e) => {
                    setBankName(e.target.value);
                    handleBankChange();
                  }}
                />
                <Input
                  placeholder="Transaction Reference (optional)"
                  value={bankReference}
                  onChange={(e) => {
                    setBankReference(e.target.value);
                    handleBankChange();
                  }}
                />
              </div>
            )}
          </CardContent>
        </Card>
      </RadioGroup>
    </div>
  );
}
