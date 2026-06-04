package com.nexcart;
import java.io.*;
import javax.servlet.*;
import javax.servlet.http.*;
import java.sql.*;

public class PaymentServlet extends HttpServlet {

    protected void doPost(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        int orderId =
                Integer.parseInt(
                        request.getParameter("orderId"));

        double amount =
                Double.parseDouble(
                        request.getParameter("amount"));

        String method =
                request.getParameter("method");

        try {

            Connection con =
                    DBConnection.getConnection();

            PreparedStatement ps =
                    con.prepareStatement(
                            "INSERT INTO payments(order_id,amount,payment_method) VALUES(?,?,?)");

            ps.setInt(1, orderId);
            ps.setDouble(2, amount);
            ps.setString(3, method);

            ps.executeUpdate();

            response.getWriter()
                    .println("Payment Successful");

        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
