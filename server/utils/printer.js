const formatReceipt = (order, restaurant) => {
    const receipt = `
========================================
${restaurant.name.toUpperCase()}
${restaurant.address.street}
${restaurant.address.city}, ${restaurant.address.state} ${restaurant.address.zip}
Phone: ${restaurant.phone}
========================================

Order #: ${order.orderNumber}
Date: ${new Date(order.createdAt).toLocaleString()}
Server: ${order.userId.name}
Table: ${order.tableNumber || 'N/A'}

----------------------------------------
ITEMS:
`;

    let itemsText = '';
    order.items.forEach(item => {
        itemsText += `${item.name} x${item.quantity}\n`;
        if (item.modifiers && item.modifiers.length > 0) {
            item.modifiers.forEach(mod => {
                itemsText += `  + ${mod.name} ${mod.price > 0 ? `(£${mod.price.toFixed(2)})` : ''}\n`;
            });
        }
        itemsText += `  £${item.price.toFixed(2)}\n\n`;
    });

    const totalsText = `
----------------------------------------
Subtotal: £${order.subtotal.toFixed(2)}
${order.discount > 0 ? `Discount: -£${order.discount.toFixed(2)}\n` : ''}Tax: £${order.tax.toFixed(2)}
----------------------------------------
TOTAL: £${order.totalAmount.toFixed(2)}

Payment: ${order.payment?.method?.toUpperCase() || 'PENDING'}
${order.payment?.tip > 0 ? `Tip: £${order.payment.tip.toFixed(2)}\n` : ''}
${order.payment?.changeGiven > 0 ? `Change: £${order.payment.changeGiven.toFixed(2)}\n` : ''}

========================================
Thank you for your business!
========================================
`;

    return receipt + itemsText + totalsText;
};

const formatKitchenTicket = (order) => {
    const ticket = `
========================================
KITCHEN TICKET
========================================

Order #: ${order.orderNumber}
Time: ${new Date(order.createdAt).toLocaleString()}
Table: ${order.tableNumber || 'Takeout'}
Server: ${order.userId.name}

----------------------------------------
ITEMS:
`;

    let itemsText = '';
    order.items.forEach(item => {
        itemsText += `${item.quantity}x ${item.name.toUpperCase()}\n`;
        
        if (item.modifiers && item.modifiers.length > 0) {
            item.modifiers.forEach(mod => {
                itemsText += `   * ${mod.name}\n`;
            });
        }
        
        if (item.specialInstructions) {
            itemsText += `   NOTE: ${item.specialInstructions}\n`;
        }
        
        itemsText += '\n';
    });

    const footerText = `
----------------------------------------
${order.notes ? `ORDER NOTES: ${order.notes}\n` : ''}========================================
`;

    return ticket + itemsText + footerText;
};

const printReceipt = async (order, restaurant) => {
    try {
        const receiptContent = formatReceipt(order, restaurant);
        console.log('RECEIPT TO PRINT:');
        console.log(receiptContent);
        return { success: true, content: receiptContent };
    } catch (error) {
        console.error('Print receipt error:', error);
        return { success: false, error: error.message };
    }
};

const printKitchenTicket = async (order) => {
    try {
        const ticketContent = formatKitchenTicket(order);
        console.log('KITCHEN TICKET TO PRINT:');
        console.log(ticketContent);
        return { success: true, content: ticketContent };
    } catch (error) {
        console.error('Print kitchen ticket error:', error);
        return { success: false, error: error.message };
    }
};

module.exports = {
    formatReceipt,
    formatKitchenTicket,
    printReceipt,
    printKitchenTicket
};