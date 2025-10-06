# Configuración Backend para Payment Success

## 1. En tu PaymentController de Spring Boot:

```java
@RestController
@RequestMapping("/api/payment")
public class PaymentController {

    @PostMapping("/pay")
    public ResponseEntity<String> createPayment(@RequestParam int credits, 
                                              @RequestParam double amount, 
                                              @RequestParam Long userId) {
        try {
            // Crear el pago con el monto exacto del plan seleccionado
            
            // Configurar los detalles de la transacción
            Amount paymentAmount = new Amount();
            paymentAmount.setCurrency("USD");
            paymentAmount.setTotal(String.format("%.2f", amount)); // Usar el amount del frontend
            
            Transaction transaction = new Transaction();
            transaction.setDescription("SMS Credits - " + credits + " credits");
            transaction.setAmount(paymentAmount);
            
            List<Transaction> transactions = new ArrayList<>();
            transactions.add(transaction);
            
            // URLs de redirección
            String successUrl = "http://98.80.167.209:8080/api/payment/success";
            String cancelUrl = "http://localhost:4200/credits";
            
            // Configurar PayPal
            Payer payer = new Payer();
            payer.setPaymentMethod("paypal");
            
            Payment payment = new Payment();
            payment.setIntent("sale");
            payment.setPayer(payer);
            payment.setTransactions(transactions);
            
            RedirectUrls redirectUrls = new RedirectUrls();
            redirectUrls.setCancelUrl(cancelUrl);
            redirectUrls.setReturnUrl(successUrl);
            payment.setRedirectUrls(redirectUrls);
            
            // Crear el pago en PayPal
            Payment createdPayment = payment.create(apiContext);
            
            // Buscar la URL de aprobación
            for(Links links : createdPayment.getLinks()){
                if(links.getRel().equals("approval_url")){
                    return ResponseEntity.ok(links.getHref());
                }
            }
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error creating payment");
        }
    }
    
    @GetMapping("/success")
    public void paymentSuccess(
            @RequestParam("token") String token,
            @RequestParam("paymentId") String paymentId,
            @RequestParam("PayerID") String payerID,
            @RequestParam("userId") Long userId,
            HttpServletResponse response) throws IOException {
        
        try {
            // Ejecutar el pago en PayPal
            Payment payment = new Payment();
            payment.setId(paymentId);
            
            PaymentExecution paymentExecution = new PaymentExecution();
            paymentExecution.setPayerId(payerID);
            
            Payment executedPayment = payment.execute(apiContext, paymentExecution);
            
            if(executedPayment.getState().equals("approved")) {
                // Actualizar créditos del usuario en la base de datos
                userService.addCredits(userId, credits);
                
                // Redireccionar al frontend con los parámetros del pago
                String redirectUrl = "http://localhost:4200/payment-success-callback" +
                    "?token=" + token +
                    "&paymentId=" + paymentId +
                    "&PayerID=" + payerID +
                    "&status=success";
                
                response.sendRedirect(redirectUrl);
            } else {
                // Redireccionar con error
                String redirectUrl = "http://localhost:4200/payment-success-callback" +
                    "?status=error" +
                    "&message=Payment not approved";
                
                response.sendRedirect(redirectUrl);
            }
            
        } catch (Exception e) {
            // Redireccionar con error
            String redirectUrl = "http://localhost:4200/payment-success-callback" +
                "?status=error" +
                "&message=" + URLEncoder.encode("Error processing payment: " + e.getMessage(), "UTF-8");
            
            response.sendRedirect(redirectUrl);
        }
    }
}
```

## 2. URLs importantes:

- **PayPal Success URL**: `http://98.80.167.209:8080/api/payment/success`
- **Frontend Redirect**: `http://localhost:4200/payment-success-callback`
- **Cancel URL**: `http://localhost:4200/credits`

## 3. Flujo completo:

1. Usuario hace clic en "Pay with PayPal"
2. PayPal redirecciona a: `http://98.80.167.209:8080/api/payment/success?token=...&paymentId=...&PayerID=...`
3. Backend procesa el pago y actualiza créditos
4. Backend redirecciona a: `http://localhost:4200/payment-success-callback?token=...&paymentId=...&PayerID=...&status=success`
5. Frontend muestra la pantalla de éxito y redirecciona a credits

## 4. Para producción:

- **PayPal Success URL**: `https://tuapi.com/api/payment/success`
- **Frontend Redirect**: `https://tudominio.com/payment-success-callback`
