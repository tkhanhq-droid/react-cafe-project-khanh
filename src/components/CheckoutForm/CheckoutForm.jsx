import "./CheckoutForm.css";
import TextField from "../TextField/TextField";

export default function CheckoutForm({
  customer,
  coupon,
  status,
  errors,
  canSubmit,
  onCustomerChange,
  onAddressChange,
  onCouponChange,
  onSubmit,
  validCoupon,
  nameInputRef,
  phoneInputRef,
  streetInputRef,
  cityInputRef,
}) {
  return (
    <form className="checkout-form" onSubmit={onSubmit}>
      <div>
        <TextField
          id="customer-name"
          label="Customer name"
          placeholder="Enter your name"
          value={customer.name}
          onChange={(value) => onCustomerChange("name", value)}
          ref={nameInputRef}
        />
        {errors.name && <p>{errors.name}</p>}
      </div>

      <div>
        <TextField
          id="customer-phone"
          label="Phone number"
          placeholder="Enter your phone number"
          value={customer.phone}
          onChange={(value) => onCustomerChange("phone", value)}
          ref={phoneInputRef}
        />
        {errors.phone && <p>{errors.phone}</p>}
      </div>

      <div>
        <TextField
          id="customer-street"
          label="Street"
          placeholder="Enter street"
          value={customer.address.street}
          onChange={(value) => onAddressChange("street", value)}
          ref={streetInputRef}
        />
        {errors.street && <p>{errors.street}</p>}
      </div>

      <div>
        <TextField
          id="customer-city"
          label="City"
          placeholder="Enter city"
          value={customer.address.city}
          onChange={(value) => onAddressChange("city", value)}
          ref={cityInputRef}
        />
        {errors.city && <p>{errors.city}</p>}
      </div>

      <div>
        <TextField
          id="customer-note"
          label="Note (optional)"
          placeholder="Enter a note"
          value={customer.note}
          onChange={(value) => onCustomerChange("note", value)}
        />
      </div>

      <div>
        <TextField
          id="customer-coupon"
          label="Coupon code"
          placeholder="e.g. REACT10"
          value={coupon}
          onChange={onCouponChange}
        />

        {coupon.trim() !== "" && (
          <p className={validCoupon ? "coupon-valid" : "coupon-invalid"}>
            {validCoupon
              ? "Coupon applied! You get 10% off."
              : "Invalid coupon code."}
          </p>
        )}
      </div>

      <button type="submit" disabled={!canSubmit || status === "sending"}>
        {status === "sending" ? "Placing order..." : "Place Order"}
      </button>
    </form>
  );
}
