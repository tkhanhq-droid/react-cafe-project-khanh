import "./SuccessMessage.css";
import OrderTracker from "../OrderTracker/OrderTracker";

export default function SuccessMessage({ order, onNewOrder }) {
  return (
    <div className="success-message">
      <h3>Order placed successfully!</h3>

      <p>Order ID: #{order.id}</p>
      <p>Customer: {order.customer.name}</p>
      <p>Total: ${order.total.toFixed(2)}</p>
      <OrderTracker orderId={order.id} />

      <button onClick={onNewOrder}>New Order</button>
    </div>
  );
}
