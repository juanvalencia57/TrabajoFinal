<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<%@ taglib uri="http://java.sun.com/jsp/jstl/functions" prefix="fn" %>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8"/>
    <title>Listado Mascotas</title>
    <style>
        body{font-family:Arial;margin:0;background:#f0f2f4;color:#222;}
        header{background:#F2F2F2;color:#222;padding:1em;text-align:center;}
        .wrap{max-width:1100px;margin:1em auto;background:#fff;padding:1em 1.2em;border-radius:6px;box-shadow:0 2px 4px rgba(0,0,0,.1);}        
        table{width:100%;border-collapse:collapse;margin-top:1em;font-size:.9em;}
        th,td{border:1px solid #ddd;padding:.5em;text-align:left;}
        th{background:#F2F2F2;color:#222;}
        tr:nth-child(even){background:#fafafa;}
        form.filters{display:flex;flex-wrap:wrap;gap:.5em;align-items:flex-end;}
        form.filters div{display:flex;flex-direction:column;}
        input[type=text]{padding:.4em;border:1px solid #bbb;border-radius:4px;}
        .actions a,.actions form button{display:inline-block;background:#27ae60;color:#fff;padding:.4em .8em;border-radius:4px;text-decoration:none;font-size:.8em;margin-right:.3em;border:none;cursor:pointer;}
        .actions a.delete{background:#c0392b;}
        .topbar{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.6em;}
        a.btn{background:#27ae60;color:#fff;padding:.6em 1em;border-radius:4px;text-decoration:none;font-weight:bold;}
        a.btn.secondary{background:#7f8c8d;}
    </style>
</head>
<body>
<header>
    <h1>Veterinaria Vida Animal - Mascotas</h1>
</header>
<div class="wrap">
    <div class="topbar">
        <a class="btn" href="pets?action=new">Nueva Mascota</a>
        <a class="btn secondary" href="grayscale/index.html">Inicio</a>
        <form method="get" action="pets" style="margin:0;">
            <input type="hidden" name="action" value="pdf"/>
            <button style="background:#8e44ad;" type="submit">Descargar PDF</button>
        </form>
    </div>

    <form method="get" action="pets" class="filters">
        <input type="hidden" name="action" value="list"/>
        <div><label>Nombre</label><input name="fnombre" value="${param.fnombre}"/></div>
        <div><label>Tipo</label><input name="ftipo" value="${param.ftipo}"/></div>
        <div><label>Origen</label><input name="forigen" value="${param.forigen}"/></div>
        <div><label>Género</label><input name="fgenero" value="${param.fgenero}"/></div>
        <div><label>&nbsp;</label><button type="submit" style="background:#16a085;color:#fff;padding:.5em .9em;border:none;border-radius:4px;cursor:pointer;">Filtrar</button></div>
    </form>

    <table>
        <thead>
            <tr>
                <th>ID</th><th>Nombre</th><th>Raza</th><th>Edad</th><th>Tipo</th><th>Peso</th><th>Ingreso</th><th>Origen</th><th>Género</th><th>Precio</th><th>Salud</th><th>Acciones</th>
            </tr>
        </thead>
        <tbody>
        <c:forEach var="p" items="${pets}">
            <tr>
                <td>${p.id}</td>
                <td>${p.nombre}</td>
                <td>${p.raza}</td>
                <td>${p.edad}</td>
                <td>${p.tipo}</td>
                <td>${p.peso}</td>
                <td>${p.fechaIngreso}</td>
                <td>${p.origen}</td>
                <td>${p.genero}</td>
                <td>${p.precio}</td>
                <td><c:out value="${fn:substring(p.infoSalud,0,40)}"/></td>
                <td class="actions">
                    <a href="pets?action=edit&id=${p.id}">Editar</a>
                    <a class="delete" href="pets?action=delete&id=${p.id}" onclick="return confirm('¿Eliminar?')">Eliminar</a>
                </td>
            </tr>
        </c:forEach>
        <c:if test="${empty pets}"><tr><td colspan="12">Sin registros</td></tr></c:if>
        </tbody>
    </table>
</div>
</body>
</html>
